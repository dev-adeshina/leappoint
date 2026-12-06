<?php

namespace App\Http\Controllers\Provider;

use App\Http\Controllers\Controller;
use App\Models\FlightBooking;
use App\Models\HotelBooking;
use App\Models\ProviderAccount;
use App\Models\ProviderClient;
use App\Support\Flights\Exceptions\FlightGatewayException;
use App\Support\Flights\FlightBookingService;
use App\Support\Flights\FlightGatewayManager;
use App\Support\MarketplacePresenter;
use App\Support\PaginationPresenter;
use App\Support\ProviderAccountResolver;
use Illuminate\Foundation\Auth\Access\AuthorizesRequests;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Validation\Rule;
use Inertia\Inertia;
use Inertia\Response;

/**
 * Provider-assisted flight booking: providers search and book on
 * behalf of their clients. The booking is associated with the
 * provider account + client, and also appears for the customer
 * (as customer_user_id when the client is a platform user).
 */
class FlightBookingController extends Controller
{
    use AuthorizesRequests;

    /**
     * Bookings made through the provider's accounts.
     */
    public function index(Request $request): Response
    {
        $accountIds = ProviderAccountResolver::approvedAccountIdsFor($request->user());

        $bookingPage = FlightBooking::query()
            ->with(['customer', 'bookedBy', 'providerAccount.profile', 'providerClient'])
            ->where(fn ($query) => $query
                ->whereIn('provider_account_id', $accountIds)
                ->orWhere('booked_by_user_id', $request->user()->id))
            ->latest()
            ->paginate(20);

        $hotelBookings = HotelBooking::query()
            ->with(['customer', 'bookedBy', 'providerAccount.profile'])
            ->where(fn ($query) => $query
                ->whereIn('provider_account_id', $accountIds)
                ->orWhere('booked_by_user_id', $request->user()->id))
            ->latest()
            ->limit(20)
            ->get();

        return Inertia::render('provider/bookings', [
            'bookings' => $bookingPage->getCollection()
                ->map(fn (FlightBooking $booking) => MarketplacePresenter::flightBooking($booking))
                ->all(),
            'hotelBookings' => $hotelBookings
                ->map(fn (HotelBooking $booking) => MarketplacePresenter::hotelBooking($booking))
                ->all(),
            'pagination' => PaginationPresenter::meta($bookingPage),
        ]);
    }

    public function show(Request $request, FlightBooking $flightBooking): Response
    {
        $this->authorize('view', $flightBooking);

        $flightBooking->load(['customer', 'bookedBy', 'providerAccount.profile', 'providerClient']);

        return Inertia::render('provider/flight-booking-detail', [
            'booking' => MarketplacePresenter::flightBooking($flightBooking),
            'client' => [
                'id' => $flightBooking->providerClient !== null ? (string) $flightBooking->providerClient->id : null,
                'name' => $flightBooking->providerClient?->name,
            ],
        ]);
    }

    /**
     * Passenger-details form for a freshly fetched offer, including
     * the client this booking is for.
     */
    public function book(Request $request, string $offer, FlightGatewayManager $flights): Response|RedirectResponse
    {
        $this->authorize('create', FlightBooking::class);

        try {
            $freshOffer = $flights->driver()->getOffer($offer);
            $componentClientKey = $this->componentClientKey($flights);
        } catch (FlightGatewayException) {
            return redirect('/provider/flights')->withErrors([
                'booking' => 'This fare could not be loaded. Please search again.',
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

        return Inertia::render('provider/flight-book', [
            'offer' => $freshOffer,
            'offerRequestId' => $request->query('offerRequestId'),
            'preview' => $flights->isPreview(),
            'componentClientKey' => $componentClientKey,
            'clients' => $clients,
            'selectedClientId' => $request->query('clientId'),
        ]);
    }

    /**
     * Create the provider-assisted booking with Duffel.
     */
    public function store(Request $request, string $offer, FlightBookingService $service): RedirectResponse
    {
        $this->authorize('create', FlightBooking::class);

        $validated = $request->validate(array_merge([
            'offerRequestId' => ['nullable', 'string', 'max:64'],
            'providerClientId' => ['required', 'integer', Rule::exists('provider_clients', 'id')],
            'threeDSecureSessionId' => ['nullable', 'string', 'max:64'],
            'cardLast4Digits' => ['nullable', 'digits:4'],
            'cardBrand' => ['nullable', 'string', 'max:32'],
        ], FlightBookingService::passengerValidationRules()));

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
                $offer,
                $validated['offerRequestId'] ?? null,
                $validated['passengers'],
                threeDSecureSessionId: $validated['threeDSecureSessionId'] ?? null,
                cardLast4Digits: $validated['cardLast4Digits'] ?? null,
                cardBrand: $validated['cardBrand'] ?? null,
            );
        } catch (FlightGatewayException) {
            return back()->withErrors([
                'booking' => 'We could not reach the flight provider. Please try again.',
            ])->withInput();
        }

        if ($booking->status === FlightBooking::STATUS_FAILED) {
            return back()->withErrors([
                'booking' => 'This booking could not be completed (reference '.$booking->reference.'). Please try again or contact support.',
            ])->withInput();
        }

        if ($booking->status === FlightBooking::STATUS_ACTION_REQUIRED) {
            return back()->withErrors([
                'booking' => 'Card authentication is incomplete (reference '.$booking->reference.'). Please complete the card check and confirm again.',
            ])->withInput();
        }

        return redirect('/provider/bookings/'.$booking->id)
            ->with('success', 'Booking confirmed for '.$client->name.'.');
    }

    public function cancel(Request $request, FlightBooking $flightBooking, FlightBookingService $service): RedirectResponse
    {
        $this->authorize('view', $flightBooking);

        try {
            $service->cancelBooking($flightBooking);
        } catch (FlightGatewayException) {
            return back()->withErrors([
                'booking' => 'This booking could not be cancelled right now. Please try again or contact support.',
            ]);
        }

        return back()->with('success', 'Booking cancelled.');
    }

    public function sync(Request $request, FlightBooking $flightBooking, FlightBookingService $service): RedirectResponse
    {
        $this->authorize('view', $flightBooking);

        try {
            $service->syncBookingStatus($flightBooking);
        } catch (FlightGatewayException) {
            return back()->withErrors([
                'booking' => 'Booking status could not be refreshed right now.',
            ]);
        }

        return back()->with('success', 'Booking status refreshed.');
    }

    /**
     * Duffel Cards component client key when card payments are active,
     * else null (balance mode needs no browser card capture).
     */
    private function componentClientKey(FlightGatewayManager $flights): ?string
    {
        if ((string) config('duffel.payment_type', 'card') !== 'card') {
            return null;
        }

        return $flights->driver()->createComponentClientKey();
    }
}
