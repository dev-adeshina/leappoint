<?php

namespace App\Support\Flights;

use App\Models\HotelBooking;
use App\Models\ProviderAccount;
use App\Models\ProviderClient;
use App\Models\User;
use App\Support\Currencies;
use App\Support\Flights\Exceptions\FlightGatewayException;
use Carbon\CarbonImmutable;
use Illuminate\Validation\ValidationException;

/**
 * Creates, cancels and refreshes hotel bookings through Duffel Stays —
 * for customers booking directly and providers booking for clients.
 * Mirrors FlightBookingService: the quote is re-fetched before
 * booking, a pending row is persisted first, then marked confirmed,
 * failed, or action-required (card authentication incomplete).
 */
class HotelBookingService
{
    public function __construct(
        private readonly StayGatewayManager $stays,
    ) {}

    /**
     * Validation rules for the guest/contact payload shared by the
     * customer and provider stay booking forms.
     *
     * @return array<string, mixed>
     */
    public static function guestValidationRules(): array
    {
        return [
            'guests' => ['required', 'array', 'min:1', 'max:9'],
            'guests.*.given_name' => ['required', 'string', 'max:100'],
            'guests.*.family_name' => ['required', 'string', 'max:100'],
            'guests.*.born_on' => ['required', 'date', 'before_or_equal:today'],
            'email' => ['required', 'email', 'max:255'],
            'phone_number' => ['required', 'string', 'regex:/^\+[1-9]\d{6,14}$/'],
            'specialRequests' => ['nullable', 'string', 'max:500'],
        ];
    }

    /**
     * @param  array<int, array{given_name: string, family_name: string, born_on: string}>  $guests
     * @param  array<string, mixed>  $searchContext
     *
     * @throws FlightGatewayException when the quote cannot be fetched
     * @throws ValidationException when the quote expired or guest counts mismatch
     */
    public function bookForCustomer(
        User $customer,
        string $quoteId,
        ?string $searchResultId,
        array $guests,
        string $email,
        string $phoneNumber,
        ?string $specialRequests = null,
        array $searchContext = [],
        ?string $threeDSecureSessionId = null,
        ?string $cardLast4Digits = null,
        ?string $cardBrand = null,
    ): HotelBooking {
        return $this->performBooking([
            'booked_by_user_id' => $customer->id,
            'customer_user_id' => $customer->id,
        ], $quoteId, $searchResultId, $guests, $email, $phoneNumber, $specialRequests, $searchContext, $threeDSecureSessionId, $cardLast4Digits, $cardBrand);
    }

    /**
     * @param  array<int, array{given_name: string, family_name: string, born_on: string}>  $guests
     * @param  array<string, mixed>  $searchContext
     *
     * @throws FlightGatewayException when the quote cannot be fetched
     * @throws ValidationException when the quote expired or guest counts mismatch
     */
    public function bookForProvider(
        User $actor,
        ProviderAccount $account,
        ProviderClient $client,
        string $quoteId,
        ?string $searchResultId,
        array $guests,
        string $email,
        string $phoneNumber,
        ?string $specialRequests = null,
        array $searchContext = [],
        ?string $threeDSecureSessionId = null,
        ?string $cardLast4Digits = null,
        ?string $cardBrand = null,
    ): HotelBooking {
        return $this->performBooking([
            'booked_by_user_id' => $actor->id,
            'customer_user_id' => $client->user_id,
            'provider_account_id' => $account->id,
            'provider_client_id' => $client->id,
        ], $quoteId, $searchResultId, $guests, $email, $phoneNumber, $specialRequests, $searchContext, $threeDSecureSessionId, $cardLast4Digits, $cardBrand);
    }

    /**
     * @throws FlightGatewayException when the cancellation cannot be completed
     * @throws ValidationException when the booking cannot be cancelled
     */
    public function cancelBooking(HotelBooking $booking): HotelBooking
    {
        if ($booking->status !== HotelBooking::STATUS_CONFIRMED
            || $booking->duffel_booking_id === null) {
            throw ValidationException::withMessages([
                'booking' => 'Only a confirmed booking can be cancelled.',
            ]);
        }

        $cancellation = $this->stays->driver()->cancelBooking($booking->duffel_booking_id);

        $booking->update([
            'status' => HotelBooking::STATUS_CANCELLED,
            'cancelled_at' => now(),
            'refund_amount' => $cancellation['refund_amount'],
            'refund_currency' => $cancellation['refund_currency'],
        ]);

        return $booking;
    }

    /**
     * @throws FlightGatewayException when the booking cannot be fetched
     */
    public function syncBookingStatus(HotelBooking $booking): HotelBooking
    {
        if ($booking->duffel_booking_id === null
            || $booking->status === HotelBooking::STATUS_CANCELLED
            || $booking->status === HotelBooking::STATUS_FAILED) {
            return $booking;
        }

        $remote = $this->stays->driver()->getBooking($booking->duffel_booking_id);
        $raw = is_array($remote['raw'] ?? null) ? $remote['raw'] : [];

        $updates = [
            'total_amount' => $remote['total_amount'] ?? $booking->total_amount,
            'total_currency' => $remote['total_currency'] ?? $booking->total_currency,
            'key_collection' => $remote['key_collection'] ?? $booking->key_collection,
        ];

        $cancelled = ($raw['status'] ?? null) === 'cancelled'
            || isset($raw['cancelled_at']);

        if ($cancelled) {
            $updates['status'] = HotelBooking::STATUS_CANCELLED;
            $updates['cancelled_at'] = $booking->cancelled_at
                ?? (isset($raw['cancelled_at']) && is_string($raw['cancelled_at'])
                    ? CarbonImmutable::parse($raw['cancelled_at'])
                    : now());
        } elseif ($booking->status === HotelBooking::STATUS_PENDING) {
            $updates['status'] = HotelBooking::STATUS_CONFIRMED;
            $updates['confirmed_at'] = $booking->confirmed_at ?? now();
        }

        $booking->update($updates);

        return $booking;
    }

    /**
     * @param  array<string, mixed>  $ownership
     * @param  array<int, array{given_name: string, family_name: string, born_on: string}>  $guests
     * @param  array<string, mixed>  $searchContext
     */
    private function performBooking(
        array $ownership,
        string $quoteId,
        ?string $searchResultId,
        array $guests,
        string $email,
        string $phoneNumber,
        ?string $specialRequests,
        array $searchContext,
        ?string $threeDSecureSessionId,
        ?string $cardLast4Digits,
        ?string $cardBrand,
    ): HotelBooking {
        $gateway = $this->stays->driver();

        $quote = $gateway->getQuote($quoteId);

        $expiresAt = isset($quote['expires_at']) && is_string($quote['expires_at'])
            ? CarbonImmutable::parse($quote['expires_at'])
            : null;

        if ($expiresAt !== null && $expiresAt->isPast()) {
            throw ValidationException::withMessages([
                'offer' => 'This rate quote has expired. Please search again.',
            ]);
        }

        $expectedGuests = isset($searchContext['guestsCount']) ? (int) $searchContext['guestsCount'] : null;

        if ($expectedGuests !== null && count($guests) !== $expectedGuests) {
            throw ValidationException::withMessages([
                'guests' => 'Guest details do not match the number of guests on this rate. Please search again.',
            ]);
        }

        $paymentType = (string) config('duffel.payment_type', 'card');

        if ($paymentType === 'card' && ($threeDSecureSessionId === null || $threeDSecureSessionId === '')) {
            throw ValidationException::withMessages([
                'threeDSecureSessionId' => 'Card authentication is required before booking. Please pay with your card to continue.',
            ]);
        }

        $accommodation = is_array($quote['accommodation'] ?? null) ? $quote['accommodation'] : [];
        $rate = is_array($quote['rate'] ?? null) ? $quote['rate'] : [];

        $booking = HotelBooking::query()->create(array_merge($ownership, [
            'reference' => $this->generateReference(),
            'duffel_quote_id' => $quoteId,
            'duffel_rate_id' => $rate['id'] ?? null,
            'duffel_search_result_id' => $searchResultId,
            'duffel_three_d_secure_session_id' => $threeDSecureSessionId,
            'card_last_4_digits' => $cardLast4Digits,
            'card_brand' => $cardBrand,
            'status' => HotelBooking::STATUS_PENDING,
            'accommodation_name' => (string) ($accommodation['name'] ?? 'Hotel'),
            'check_in_date' => $quote['check_in_date'] ?? null,
            'check_out_date' => $quote['check_out_date'] ?? null,
            'rooms_count' => (int) ($searchContext['roomsCount'] ?? 1),
            'guests_count' => count($guests),
            'total_amount' => $quote['total_amount'] ?? null,
            'total_currency' => $quote['total_currency'] ?? null,
            'search_params' => $searchContext,
            'accommodation_snapshot' => $accommodation !== [] ? $accommodation : null,
            'rate_snapshot' => $rate !== [] ? $rate : null,
            'guest_details' => [
                'guests' => $guests,
                'email' => $email,
                'phone_number' => $phoneNumber,
            ],
            'special_requests' => $specialRequests,
            'expires_at' => $expiresAt,
        ]));

        $payload = [
            'quote_id' => $quoteId,
            'phone_number' => $phoneNumber,
            'email' => $email,
            'guests' => array_values($guests),
        ];

        if ($specialRequests !== null && $specialRequests !== '') {
            $payload['accommodation_special_requests'] = $specialRequests;
        }

        if ($paymentType === 'card') {
            $payload['payments'] = [[
                'type' => 'card',
                'currency' => $quote['total_currency'] ?? Currencies::defaultCode(),
                'amount' => (string) ($quote['total_amount'] ?? '0.00'),
                'three_d_secure_session_id' => $threeDSecureSessionId,
            ]];
        }

        try {
            $remote = $gateway->createBooking($payload);
        } catch (FlightGatewayException $exception) {
            $message = $exception->getMessage();
            $needsAuthentication = $paymentType === 'card'
                && (str_contains(strtolower($message), 'three_d')
                    || str_contains(strtolower($message), 'authentication required'));

            $booking->update([
                'status' => $needsAuthentication
                    ? HotelBooking::STATUS_ACTION_REQUIRED
                    : HotelBooking::STATUS_FAILED,
                'failure_reason' => $message,
            ]);

            return $booking;
        }

        $booking->update([
            'status' => HotelBooking::STATUS_CONFIRMED,
            'duffel_booking_id' => $remote['id'] ?? null,
            'total_amount' => $remote['total_amount'] ?? $booking->total_amount,
            'total_currency' => $remote['total_currency'] ?? $booking->total_currency,
            'key_collection' => $remote['key_collection'] ?? null,
            'confirmed_at' => isset($remote['confirmed_at']) && is_string($remote['confirmed_at'])
                ? CarbonImmutable::parse($remote['confirmed_at'])
                : now(),
            'failure_reason' => null,
        ]);

        return $booking;
    }

    private function generateReference(): string
    {
        do {
            $reference = 'HTL-'.now()->year.'-'.random_int(1000, 9999);
        } while (HotelBooking::query()->where('reference', $reference)->exists());

        return $reference;
    }
}
