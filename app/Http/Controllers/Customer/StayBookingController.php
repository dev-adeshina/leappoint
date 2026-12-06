<?php

namespace App\Http\Controllers\Customer;

use App\Http\Controllers\Controller;
use App\Models\HotelBooking;
use App\Support\Flights\Exceptions\FlightGatewayException;
use App\Support\Flights\HotelBookingService;
use App\Support\Flights\StayGatewayManager;
use App\Support\MarketplacePresenter;
use Illuminate\Foundation\Auth\Access\AuthorizesRequests;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;

class StayBookingController extends Controller
{
    use AuthorizesRequests;

    /**
     * Guest-details form for a freshly created rate quote.
     */
    public function book(Request $request, string $rate, StayGatewayManager $stays): Response|RedirectResponse
    {
        $this->authorize('create', HotelBooking::class);

        try {
            $quote = $stays->driver()->createQuote($rate);
            $componentClientKey = $this->componentClientKey($stays);
        } catch (FlightGatewayException) {
            return redirect('/stays')->withErrors([
                'booking' => 'This rate could not be loaded. Please search again.',
            ]);
        }

        $nameParts = explode(' ', trim($request->user()->name), 2);

        return Inertia::render('customer/stay-book', [
            'quote' => $quote,
            'componentClientKey' => $componentClientKey,
            'preview' => $stays->isPreview(),
            'guestsCount' => (int) $request->query('guests', 1),
            'roomsCount' => (int) $request->query('rooms', 1),
            'searchResultId' => $request->query('searchResultId'),
            'leadGuest' => [
                'givenName' => $nameParts[0],
                'familyName' => $nameParts[1] ?? '',
                'email' => $request->user()->email,
            ],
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
            'threeDSecureSessionId' => ['nullable', 'string', 'max:64'],
            'cardLast4Digits' => ['nullable', 'digits:4'],
            'cardBrand' => ['nullable', 'string', 'max:32'],
        ], HotelBookingService::guestValidationRules()));

        try {
            $booking = $service->bookForCustomer(
                $request->user(),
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

        return redirect('/customer/stays/'.$booking->id)
            ->with('success', 'Hotel booking confirmed.');
    }

    public function show(Request $request, HotelBooking $hotelBooking): Response
    {
        $this->authorize('view', $hotelBooking);

        $hotelBooking->load(['customer', 'bookedBy', 'providerAccount.profile', 'providerClient']);

        return Inertia::render('customer/stay-booking-detail', [
            'booking' => MarketplacePresenter::hotelBooking($hotelBooking),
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
