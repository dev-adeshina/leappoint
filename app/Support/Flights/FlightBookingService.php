<?php

namespace App\Support\Flights;

use App\Models\FlightBooking;
use App\Models\ProviderAccount;
use App\Models\ProviderClient;
use App\Models\User;
use App\Support\Currencies;
use App\Support\Flights\Exceptions\FlightGatewayException;
use Carbon\CarbonImmutable;
use Illuminate\Validation\Rule;
use Illuminate\Validation\ValidationException;

/**
 * Creates, cancels and refreshes flight bookings through the configured
 * flight gateway — for customers booking directly and for providers
 * booking on behalf of their clients.
 *
 * The offer is always re-fetched before booking (fares go stale fast),
 * a pending FlightBooking row is persisted first, then marked confirmed
 * or failed depending on the gateway outcome — failed attempts stay on
 * record with their failure reason.
 */
class FlightBookingService
{
    public function __construct(
        private readonly FlightGatewayManager $flights,
    ) {}

    /**
     * Validation rules for the passenger-details payload shared by the
     * customer and provider booking forms.
     *
     * @return array<string, mixed>
     */
    public static function passengerValidationRules(): array
    {
        return [
            'passengers' => ['required', 'array', 'min:1', 'max:9'],
            'passengers.*.title' => ['required', Rule::in(['mr', 'mrs', 'miss', 'ms', 'dr'])],
            'passengers.*.gender' => ['required', Rule::in(['m', 'f', 'x'])],
            'passengers.*.given_name' => ['required', 'string', 'max:100'],
            'passengers.*.family_name' => ['required', 'string', 'max:100'],
            'passengers.*.born_on' => ['required', 'date', 'before_or_equal:today'],
            'passengers.*.email' => ['required', 'email', 'max:255'],
            'passengers.*.phone_number' => ['required', 'string', 'regex:/^\+[1-9]\d{6,14}$/'],
        ];
    }

    /**
     * Book a flight directly for the signed-in customer.
     *
     * @param  array<int, array{title: string, gender: string, given_name: string, family_name: string, born_on: string, email: string, phone_number: string}>  $passengerDetails
     * @param  array<string, mixed>  $searchContext
     *
     * @throws FlightGatewayException when the offer cannot be fetched
     * @throws ValidationException when the offer expired or passenger counts mismatch
     */
    public function bookForCustomer(
        User $customer,
        string $offerId,
        ?string $offerRequestId,
        array $passengerDetails,
        array $searchContext = [],
        ?string $threeDSecureSessionId = null,
        ?string $cardLast4Digits = null,
        ?string $cardBrand = null,
    ): FlightBooking {
        return $this->performBooking([
            'booked_by_user_id' => $customer->id,
            'customer_user_id' => $customer->id,
        ], $offerId, $offerRequestId, $passengerDetails, $searchContext, $threeDSecureSessionId, $cardLast4Digits, $cardBrand);
    }

    /**
     * Book a flight on behalf of one of the provider's clients.
     *
     * @param  array<int, array{title: string, gender: string, given_name: string, family_name: string, born_on: string, email: string, phone_number: string}>  $passengerDetails
     * @param  array<string, mixed>  $searchContext
     *
     * @throws FlightGatewayException when the offer cannot be fetched
     * @throws ValidationException when the offer expired or passenger counts mismatch
     */
    public function bookForProvider(
        User $actor,
        ProviderAccount $account,
        ProviderClient $client,
        string $offerId,
        ?string $offerRequestId,
        array $passengerDetails,
        array $searchContext = [],
        ?string $threeDSecureSessionId = null,
        ?string $cardLast4Digits = null,
        ?string $cardBrand = null,
    ): FlightBooking {
        return $this->performBooking([
            'booked_by_user_id' => $actor->id,
            'customer_user_id' => $client->user_id,
            'provider_account_id' => $account->id,
            'provider_client_id' => $client->id,
        ], $offerId, $offerRequestId, $passengerDetails, $searchContext, $threeDSecureSessionId, $cardLast4Digits, $cardBrand);
    }

    /**
     * Cancel a confirmed booking with the gateway and record the
     * refund details Duffel reports.
     *
     * @throws FlightGatewayException when the cancellation cannot be completed
     * @throws ValidationException when the booking cannot be cancelled
     */
    public function cancelBooking(FlightBooking $booking): FlightBooking
    {
        if ($booking->status !== FlightBooking::STATUS_CONFIRMED
            || $booking->duffel_order_id === null) {
            throw ValidationException::withMessages([
                'booking' => 'Only a confirmed booking can be cancelled.',
            ]);
        }

        $cancellation = $this->flights->driver()->cancelOrder($booking->duffel_order_id);

        $booking->update([
            'status' => FlightBooking::STATUS_CANCELLED,
            'cancelled_at' => now(),
            'refund_amount' => $cancellation['refund_amount'],
            'refund_currency' => $cancellation['refund_currency'],
        ]);

        return $booking;
    }

    /**
     * Re-fetch the order from the gateway and reconcile the local
     * booking (reference/totals, cancellation, confirmation).
     *
     * @throws FlightGatewayException when the order cannot be fetched
     */
    public function syncBookingStatus(FlightBooking $booking): FlightBooking
    {
        if ($booking->duffel_order_id === null
            || $booking->status === FlightBooking::STATUS_CANCELLED
            || $booking->status === FlightBooking::STATUS_FAILED) {
            return $booking;
        }

        $order = $this->flights->driver()->getOrder($booking->duffel_order_id);
        $raw = is_array($order['raw'] ?? null) ? $order['raw'] : [];

        $updates = [
            'duffel_booking_reference' => $order['booking_reference'] ?? $booking->duffel_booking_reference,
            'total_amount' => $order['total_amount'] ?? $booking->total_amount,
            'total_currency' => $order['total_currency'] ?? $booking->total_currency,
        ];

        $cancelled = ($raw['status'] ?? null) === 'cancelled'
            || isset($raw['cancelled_at']);

        if ($cancelled) {
            $updates['status'] = FlightBooking::STATUS_CANCELLED;
            // Duffel orders carry cancelled_at (verified against the
            // test API); fall back to local time when absent.
            $updates['cancelled_at'] = $booking->cancelled_at
                ?? (isset($raw['cancelled_at']) && is_string($raw['cancelled_at'])
                    ? CarbonImmutable::parse($raw['cancelled_at'])
                    : now());
        } elseif ($booking->status === FlightBooking::STATUS_PENDING) {
            $updates['status'] = FlightBooking::STATUS_CONFIRMED;
            $updates['confirmed_at'] = $booking->confirmed_at ?? now();
        }

        $booking->update($updates);

        return $booking;
    }

    /**
     * @param  array<string, mixed>  $ownership
     * @param  array<int, array{title: string, gender: string, given_name: string, family_name: string, born_on: string, email: string, phone_number: string}>  $passengerDetails
     * @param  array<string, mixed>  $searchContext
     */
    private function performBooking(
        array $ownership,
        string $offerId,
        ?string $offerRequestId,
        array $passengerDetails,
        array $searchContext,
        ?string $threeDSecureSessionId,
        ?string $cardLast4Digits,
        ?string $cardBrand,
    ): FlightBooking {
        $gateway = $this->flights->driver();

        $offer = $gateway->getOffer($offerId);

        $expiresAt = isset($offer['expires_at']) && is_string($offer['expires_at'])
            ? CarbonImmutable::parse($offer['expires_at'])
            : null;

        if ($expiresAt !== null && $expiresAt->isPast()) {
            throw ValidationException::withMessages([
                'offer' => 'This fare has expired. Please search again.',
            ]);
        }

        $offerPassengers = array_values((array) ($offer['passengers'] ?? []));

        if (count($passengerDetails) !== count($offerPassengers)) {
            throw ValidationException::withMessages([
                'passengers' => 'Passenger details do not match the number of travellers on this fare. Please search again.',
            ]);
        }

        $paymentType = (string) config('duffel.payment_type', 'card');

        if ($paymentType === 'card' && ($threeDSecureSessionId === null || $threeDSecureSessionId === '')) {
            throw ValidationException::withMessages([
                'threeDSecureSessionId' => 'Card authentication is required before booking. Please pay with your card to continue.',
            ]);
        }

        $slices = array_values((array) ($offer['slices'] ?? []));
        $firstSlice = is_array($slices[0] ?? null) ? $slices[0] : [];
        $lastSlice = is_array($slices[array_key_last($slices)] ?? null) ? $slices[array_key_last($slices)] : [];

        $booking = FlightBooking::query()->create(array_merge($ownership, [
            'reference' => $this->generateReference(),
            'duffel_offer_request_id' => $offerRequestId,
            'duffel_offer_id' => $offerId,
            'status' => FlightBooking::STATUS_PENDING,
            'origin' => (string) ($firstSlice['origin_code'] ?? ''),
            'destination' => (string) ($lastSlice['destination_code'] ?? $firstSlice['destination_code'] ?? ''),
            'departure_date' => $this->sliceDate($firstSlice),
            'return_date' => count($slices) > 1 ? $this->sliceDate($lastSlice) : null,
            'passengers_count' => count($passengerDetails),
            'cabin_class' => $offerPassengers[0]['cabin_class'] ?? null,
            'total_amount' => $offer['total_amount'] ?? null,
            'total_currency' => $offer['total_currency'] ?? null,
            'duffel_three_d_secure_session_id' => $threeDSecureSessionId,
            'card_last_4_digits' => $cardLast4Digits,
            'card_brand' => $cardBrand,
            'search_params' => $searchContext,
            'offer_snapshot' => $offer,
            'passenger_details' => $passengerDetails,
            'expires_at' => $expiresAt,
        ]));

        $passengers = [];

        foreach (array_values($passengerDetails) as $index => $detail) {
            $passenger = $offerPassengers[$index];

            $passengers[] = [
                'id' => $passenger['id'],
                'title' => $detail['title'],
                'gender' => $detail['gender'],
                'given_name' => $detail['given_name'],
                'family_name' => $detail['family_name'],
                'born_on' => $detail['born_on'],
                'email' => $detail['email'],
                'phone_number' => $detail['phone_number'],
            ];
        }

        $payment = [
            'type' => $paymentType,
            'currency' => $offer['total_currency'] ?? Currencies::defaultCode(),
            'amount' => (string) ($offer['total_amount'] ?? '0.00'),
        ];

        if ($paymentType === 'card') {
            $payment['three_d_secure_session_id'] = $threeDSecureSessionId;
        }

        try {
            $order = $gateway->createOrder([
                'offer_id' => $offerId,
                'passengers' => $passengers,
                'payments' => [$payment],
            ]);
        } catch (FlightGatewayException $exception) {
            $message = $exception->getMessage();
            $needsAuthentication = $paymentType === 'card'
                && (str_contains(strtolower($message), 'three_d')
                    || str_contains(strtolower($message), 'authentication required'));

            $booking->update([
                'status' => $needsAuthentication
                    ? FlightBooking::STATUS_ACTION_REQUIRED
                    : FlightBooking::STATUS_FAILED,
                'failure_reason' => $message,
            ]);

            return $booking;
        }

        $booking->update([
            'status' => FlightBooking::STATUS_CONFIRMED,
            'duffel_order_id' => $order['id'] ?? null,
            'duffel_booking_reference' => $order['booking_reference'] ?? null,
            'total_amount' => $order['total_amount'] ?? $booking->total_amount,
            'total_currency' => $order['total_currency'] ?? $booking->total_currency,
            'confirmed_at' => now(),
            'failure_reason' => null,
        ]);

        return $booking;
    }

    private function generateReference(): string
    {
        do {
            $reference = 'FLT-'.now()->year.'-'.random_int(1000, 9999);
        } while (FlightBooking::query()->where('reference', $reference)->exists());

        return $reference;
    }

    /**
     * @param  array<string, mixed>  $slice
     */
    private function sliceDate(array $slice): ?string
    {
        $departingAt = $slice['departing_at'] ?? null;

        if (! is_string($departingAt) || $departingAt === '') {
            return null;
        }

        return CarbonImmutable::parse($departingAt)->toDateString();
    }
}
