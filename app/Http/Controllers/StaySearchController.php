<?php

namespace App\Http\Controllers;

use App\Support\Flights\Exceptions\FlightGatewayException;
use App\Support\Flights\StayGatewayManager;
use Illuminate\Http\Request;
use Illuminate\Validation\Rule;
use Inertia\Inertia;
use Inertia\Response;

/**
 * Public (and provider-workspace) Duffel Stays search + rates.
 * Destinations are curated in config/stays.php because Duffel
 * searches by coordinates, not place names.
 */
class StaySearchController extends Controller
{
    public function index(Request $request, StayGatewayManager $stays): Response
    {
        return $this->search($request, $stays, '/customer/stays/book', '/stays', '/stays');
    }

    public function providerIndex(Request $request, StayGatewayManager $stays): Response
    {
        return $this->search($request, $stays, '/provider/stays/book', '/provider/stays', '/provider/stays');
    }

    public function rates(Request $request, string $searchResultId, StayGatewayManager $stays): Response
    {
        return $this->ratesFor($request, $searchResultId, $stays, '/customer/stays/book');
    }

    public function providerRates(Request $request, string $searchResultId, StayGatewayManager $stays): Response
    {
        return $this->ratesFor($request, $searchResultId, $stays, '/provider/stays/book');
    }

    private function search(Request $request, StayGatewayManager $stays, string $bookingBasePath, string $formAction, string $ratesBasePath): Response
    {
        $destinations = (array) config('stays.destinations', []);

        $filters = [
            'destination' => (string) $request->query('destination', ''),
            'checkInDate' => (string) $request->query('checkInDate', ''),
            'checkOutDate' => (string) $request->query('checkOutDate', ''),
            'guests' => (int) $request->query('guests', 2),
            'rooms' => (int) $request->query('rooms', 1),
        ];

        $searched = $filters['destination'] !== ''
            || $filters['checkInDate'] !== ''
            || $filters['checkOutDate'] !== '';

        $results = null;
        $error = null;

        if ($searched) {
            $validated = $request->validate([
                'destination' => ['required', 'string', Rule::in(array_column($destinations, 'name'))],
                'checkInDate' => ['required', 'date', 'after_or_equal:today'],
                'checkOutDate' => ['required', 'date', 'after:checkInDate'],
                'guests' => ['nullable', 'integer', 'min:1', 'max:9'],
                'rooms' => ['nullable', 'integer', 'min:1', 'max:5'],
            ]);

            $destination = collect($destinations)->firstWhere('name', $validated['destination']);

            try {
                $results = $stays->driver()->searchStays([
                    'location' => [
                        'latitude' => $destination['latitude'],
                        'longitude' => $destination['longitude'],
                        'radius' => $destination['radius'] ?? 10,
                    ],
                    'check_in_date' => $validated['checkInDate'],
                    'check_out_date' => $validated['checkOutDate'],
                    'guests' => array_fill(0, (int) ($validated['guests'] ?? 2), ['type' => 'adult']),
                    'rooms' => (int) ($validated['rooms'] ?? 1),
                ]);
            } catch (FlightGatewayException) {
                $results = [];
                $error = 'Hotel search is unavailable right now. Please try again in a moment.';
            }
        }

        return Inertia::render('public/stays', [
            'results' => $results,
            'searched' => $searched,
            'error' => $error,
            'filters' => $filters,
            'destinations' => $destinations,
            'preview' => $stays->isPreview(),
            'bookingBasePath' => $bookingBasePath,
            'formAction' => $formAction,
            'ratesBasePath' => $ratesBasePath,
        ]);
    }

    private function ratesFor(Request $request, string $searchResultId, StayGatewayManager $stays, string $bookingBasePath): Response
    {
        $error = null;
        $rooms = [];

        try {
            $rooms = $stays->driver()->fetchRates($searchResultId);
        } catch (FlightGatewayException) {
            $error = 'Room rates are unavailable right now. Please try again in a moment.';
        }

        return Inertia::render('public/stay-rates', [
            'searchResultId' => $searchResultId,
            'rooms' => $rooms,
            'error' => $error,
            'preview' => $stays->isPreview(),
            'bookingBasePath' => $bookingBasePath,
            'context' => [
                'guestsCount' => (int) $request->query('guests', 2),
                'roomsCount' => (int) $request->query('rooms', 1),
                'checkInDate' => (string) $request->query('checkInDate', ''),
                'checkOutDate' => (string) $request->query('checkOutDate', ''),
            ],
        ]);
    }
}
