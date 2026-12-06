<?php

namespace App\Http\Controllers\Customer;

use App\Http\Controllers\Controller;
use App\Models\FlightBooking;
use App\Models\HotelBooking;
use App\Support\Flights\Exceptions\FlightGatewayException;
use App\Support\Flights\FlightBookingService;
use App\Support\Flights\FlightGatewayManager;
use App\Support\MarketplacePresenter;
use App\Support\PaginationPresenter;
use Illuminate\Foundation\Auth\Access\AuthorizesRequests;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;

class FlightBookingController extends Controller
{
    use AuthorizesRequests;

    /**
     * The signed-in customer's flight bookings (booked directly or by
     * a provider on their behalf).
     */
    public function index(Request $request): Response
    {
        $user = $request->user();

        $bookingPage = FlightBooking::query()
            ->with(['customer', 'bookedBy', 'providerAccount.profile'])
            ->where(fn ($query) => $query
                ->where('customer_user_id', $user->id)
                ->orWhere('booked_by_user_id', $user->id))
            ->latest()
            ->paginate(20);

        $hotelBookings = HotelBooking::query()
            ->with(['customer', 'bookedBy', 'providerAccount.profile'])
            ->where(fn ($query) => $query
                ->where('customer_user_id', $user->id)
                ->orWhere('booked_by_user_id', $user->id))
            ->latest()
            ->limit(20)
            ->get();

        return Inertia::render('customer/bookings', [
            'bookings' => $bookingPage->getCollection()
                ->map(fn (FlightBooking $booking) => MarketplacePresenter::flightBooking($booking))
                ->all(),
            'hotelBookings' => $hotelBookings
                ->map(fn (HotelBooking $booking) => MarketplacePresenter::hotelBooking($booking))
                ->all(),
            'pagination' => PaginationPresenter::meta($bookingPage),
        ]);
    }

    /**
     * One of the signed-in customer's bookings.
     */
    public function show(Request $request, FlightBooking $flightBooking): Response
    {
        $this->authorize('view', $flightBooking);

        $flightBooking->load(['customer', 'bookedBy', 'providerAccount.profile']);

        return Inertia::render('customer/flight-booking-detail', [
            'booking' => MarketplacePresenter::flightBooking($flightBooking),
        ]);
    }

    /**
     * Passenger-details form for one freshly fetched offer.
     */
    public function book(Request $request, string $offer, FlightGatewayManager $flights): Response|RedirectResponse
    {
        $this->authorize('create', FlightBooking::class);

        try {
            $freshOffer = $flights->driver()->getOffer($offer);
            $componentClientKey = $this->componentClientKey($flights);
        } catch (FlightGatewayException) {
            return redirect('/flights')->withErrors([
                'booking' => 'This fare could not be loaded. Please search again.',
            ]);
        }

        $nameParts = explode(' ', trim($request->user()->name), 2);

        return Inertia::render('customer/flight-book', [
            'offer' => $freshOffer,
            'offerRequestId' => $request->query('offerRequestId'),
            'preview' => $flights->isPreview(),
            'componentClientKey' => $componentClientKey,
            'leadPassenger' => [
                'givenName' => $nameParts[0],
                'familyName' => $nameParts[1] ?? '',
                'email' => $request->user()->email,
            ],
        ]);
    }

    /**
     * Create the booking with Duffel and persist the outcome.
     */
    public function store(Request $request, string $offer, FlightBookingService $service): RedirectResponse
    {
        $this->authorize('create', FlightBooking::class);

        $validated = $request->validate(array_merge([
            'offerRequestId' => ['nullable', 'string', 'max:64'],
            'threeDSecureSessionId' => ['nullable', 'string', 'max:64'],
            'cardLast4Digits' => ['nullable', 'digits:4'],
            'cardBrand' => ['nullable', 'string', 'max:32'],
        ], FlightBookingService::passengerValidationRules()));

        try {
            $booking = $service->bookForCustomer(
                $request->user(),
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
                'booking' => 'This booking could not be completed (reference '.$booking->reference.'). You have not been charged for this attempt — please try again or contact support.',
            ])->withInput();
        }

        if ($booking->status === FlightBooking::STATUS_ACTION_REQUIRED) {
            return back()->withErrors([
                'booking' => 'Card authentication is incomplete (reference '.$booking->reference.'). Please complete the card check and confirm again.',
            ])->withInput();
        }

        return redirect('/customer/bookings/'.$booking->id)
            ->with('success', 'Booking confirmed.');
    }

    /**
     * Cancel a confirmed booking with the airline via Duffel.
     */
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

    /**
     * Refresh the booking from Duffel (lazy status sync).
     */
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
