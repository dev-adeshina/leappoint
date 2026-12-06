<?php

namespace App\Http\Controllers\Provider;

use App\Http\Controllers\Controller;
use App\Models\HotelBooking;
use App\Models\ProviderAccount;
use App\Models\ProviderClient;
use App\Support\Flights\Exceptions\FlightGatewayException;
use App\Support\Flights\HotelBookingService;
use App\Support\Flights\StayGatewayManager;
use App\Support\MarketplacePresenter;
use App\Support\ProviderAccountResolver;
use Illuminate\Foundation\Auth\Access\AuthorizesRequests;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Validation\Rule;
use Inertia\Inertia;
use Inertia\Response;

/**
 * Provider-assisted hotel booking (mirrors the flight flow):
 * quote the rate, book for a client, manage the booking.
 */
class StayBookingController extends Controller
{
    use AuthorizesRequests;

    public function book(Request $request, string $rate, StayGatewayManager $stays): Response|RedirectResponse
    {
        $this->authorize('create', HotelBooking::class);

        try {
            $quote = $stays->driver()->createQuote($rate);
            $componentClientKey = $this->componentClientKey($stays);
        } catch (FlightGatewayException) {
            return redirect('/provider/stays')->withErrors([
                'booking' => 'This rate could not be loaded. Please search again.',
            ]);
        }

        $accountIds = ProviderAccountResolver::approvedAccountIdsFor($request->user());

        $clients = ProviderClient::query()
            ->with('user')
            ->whereIn('provider_account_id', $accountIds)
            ->orderBy('name')
            ->get()
            ->map(fn (ProviderClient $client) => [
                'id' => (string) $client->id,
                'name' => $client->name,
                'email' => $client->email,
                'userName' => $client->user?->name,
                'userEmail' => $client->user?->email,
            ])
            ->all();

        return Inertia::render('provider/stay-book', [
            'quote' => $quote,
            'componentClientKey' => $componentClientKey,
            'preview' => $stays->isPreview(),
            'guestsCount' => (int) $request->query('guests', 1),
            'roomsCount' => (int) $request->query('rooms', 1),
            'searchResultId' => $request->query('searchResultId'),
            'clients' => $clients,
            'selectedClientId' => $request->query('clientId'),
        ]);
    }

    public function store(Request $request, string $rate, HotelBookingService $service): RedirectResponse
    {
        $this->authorize('create', HotelBooking::class);

        $validated = $request->validate(array_merge([
            'quoteId' => ['required', 'string', 'max:64'],
            'searchResultId' => ['nullable', 'string', 'max:64'],
            'guestsCount' => ['nullable', 'integer', 'min:1', 'max:9'],
            'roomsCount' => ['nullable', 'integer', 'min:1', 'max:5'],
            'providerClientId' => ['required', 'integer', Rule::exists('provider_clients', 'id')],
            'threeDSecureSessionId' => ['nullable', 'string', 'max:64'],
            'cardLast4Digits' => ['nullable', 'digits:4'],
            'cardBrand' => ['nullable', 'string', 'max:32'],
        ], HotelBookingService::guestValidationRules()));

        $client = ProviderClient::query()
            ->with('providerAccount')
            ->findOrFail((int) $validated['providerClientId']);

        $accountIds = ProviderAccountResolver::approvedAccountIdsFor($request->user());

        abort_unless(
            in_array($client->provider_account_id, $accountIds, true),
            403,
            'This client does not belong to one of your provider accounts.',
        );

        $account = ProviderAccount::query()->findOrFail($client->provider_account_id);

        $this->authorize('view', $client);

        try {
            $booking = $service->bookForProvider(
                $request->user(),
                $account,
                $client,
                $validated['quoteId'],
                $validated['searchResultId'] ?? null,
                $validated['guests'],
                $validated['email'],
                $validated['phone_number'],
                $validated['specialRequests'] ?? null,
                [
                    'guestsCount' => (int) ($validated['guestsCount'] ?? count($validated['guests'])),
                    'roomsCount' => (int) ($validated['roomsCount'] ?? 1),
                    'rateId' => $rate,
                ],
                threeDSecureSessionId: $validated['threeDSecureSessionId'] ?? null,
                cardLast4Digits: $validated['cardLast4Digits'] ?? null,
                cardBrand: $validated['cardBrand'] ?? null,
            );
        } catch (FlightGatewayException) {
            return back()->withErrors([
                'booking' => 'We could not reach the hotel provider. Please try again.',
            ])->withInput();
        }

        if ($booking->status === HotelBooking::STATUS_FAILED) {
            return back()->withErrors([
                'booking' => 'This booking could not be completed (reference '.$booking->reference.'). Please try again or contact support.',
            ])->withInput();
        }

        if ($booking->status === HotelBooking::STATUS_ACTION_REQUIRED) {
            return back()->withErrors([
                'booking' => 'Card authentication is incomplete (reference '.$booking->reference.'). Please complete the card check and confirm again.',
            ])->withInput();
        }

        return redirect('/provider/stays/'.$booking->id)
            ->with('success', 'Hotel booking confirmed for '.$client->name.'.');
    }

    public function show(Request $request, HotelBooking $hotelBooking): Response
    {
        $this->authorize('view', $hotelBooking);

        $hotelBooking->load(['customer', 'bookedBy', 'providerAccount.profile', 'providerClient']);

        return Inertia::render('provider/stay-booking-detail', [
            'booking' => MarketplacePresenter::hotelBooking($hotelBooking),
            'client' => [
                'id' => $hotelBooking->providerClient !== null ? (string) $hotelBooking->providerClient->id : null,
                'name' => $hotelBooking->providerClient?->name,
            ],
        ]);
    }

    public function cancel(Request $request, HotelBooking $hotelBooking, HotelBookingService $service): RedirectResponse
    {
        $this->authorize('view', $hotelBooking);

        try {
            $service->cancelBooking($hotelBooking);
        } catch (FlightGatewayException) {
            return back()->withErrors([
                'booking' => 'This booking could not be cancelled right now. Please try again or contact support.',
            ]);
        }

        return back()->with('success', 'Booking cancelled.');
    }

    public function sync(Request $request, HotelBooking $hotelBooking, HotelBookingService $service): RedirectResponse
    {
        $this->authorize('view', $hotelBooking);

        try {
            $service->syncBookingStatus($hotelBooking);
        } catch (FlightGatewayException) {
            return back()->withErrors([
                'booking' => 'Booking status could not be refreshed right now.',
            ]);
        }

        return back()->with('success', 'Booking status refreshed.');
    }

    private function componentClientKey(StayGatewayManager $stays): ?string
    {
        if ((string) config('duffel.payment_type', 'card') !== 'card') {
            return null;
        }

        return $stays->driver()->createComponentClientKey();
    }
}
