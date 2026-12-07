<?php

namespace App\Http\Controllers;

use App\Support\Flights\AirportCatalogue;
use App\Support\Flights\Exceptions\FlightGatewayException;
use App\Support\Flights\FlightGatewayManager;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Validation\Rule;
use Inertia\Inertia;
use Inertia\Response;

class FlightSearchController extends Controller
{
    /**
     * Public flight search. With no search parameters it renders the
     * empty search form; with parameters it queries the configured
     * flight gateway (Duffel, or the fake outside production).
     */
    public function index(Request $request, FlightGatewayManager $flights, AirportCatalogue $catalogue): Response
    {
        return $this->search($request, $flights, $catalogue, '/customer/flights/book');
    }

    /**
     * Place suggestions for the From/To pickers: matches city, country
     * and airport names as well as IATA codes, e.g. "Ghana", "Accra",
     * "Kotoka" and "ACC" all find Accra, Ghana - Kotoka Airport (ACC).
     * Live Duffel suggestions extend the curated catalogue; curated
     * entries win on duplicates (and are the fallback when the live
     * gateway is unavailable or unconfigured).
     */
    public function airports(Request $request, FlightGatewayManager $flights, AirportCatalogue $catalogue): JsonResponse
    {
        $validated = $request->validate([
            'q' => ['required', 'string', 'min:2', 'max:60'],
        ]);

        $query = trim($validated['q']);
        $places = $catalogue->search($query);
        $seen = [];

        foreach ($places as $place) {
            $seen[strtoupper((string) $place['code'])] = true;
        }

        try {
            foreach ($flights->driver()->suggestPlaces($query) as $place) {
                $code = strtoupper((string) ($place['code'] ?? ''));

                if ($code === '' || isset($seen[$code])) {
                    continue;
                }

                $seen[$code] = true;
                $places[] = $place;
            }
        } catch (FlightGatewayException) {
            // Curated catalogue above is already a usable answer.
        }

        return response()->json(['places' => array_slice($places, 0, 8)]);
    }

    /**
     * Provider workspace search: same results page, but booking leads
     * into the provider-assisted flow.
     */
    public function providerIndex(Request $request, FlightGatewayManager $flights, AirportCatalogue $catalogue): Response
    {
        return $this->search($request, $flights, $catalogue, '/provider/flights/book');
    }

    private function search(Request $request, FlightGatewayManager $flights, AirportCatalogue $catalogue, string $bookingBasePath): Response
    {
        $filters = [
            'origin' => strtoupper((string) $request->query('origin', '')),
            'destination' => strtoupper((string) $request->query('destination', '')),
            'departureDate' => (string) $request->query('departureDate', ''),
            'returnDate' => (string) $request->query('returnDate', ''),
            'passengers' => (int) $request->query('passengers', 1),
            'cabinClass' => (string) $request->query('cabinClass', 'economy'),
            'nonStopOnly' => $request->boolean('nonStopOnly'),
            'maxPrice' => (string) $request->query('maxPrice', ''),
            'airline' => (string) $request->query('airline', ''),
        ];

        $searched = $filters['origin'] !== ''
            || $filters['destination'] !== ''
            || $filters['departureDate'] !== '';

        $offers = null;
        $offerRequestId = null;
        $error = null;

        if ($searched) {
            $validated = $request->validate([
                'origin' => ['required', 'string', 'size:3', 'regex:/^[A-Za-z]{3}$/'],
                'destination' => ['required', 'string', 'size:3', 'regex:/^[A-Za-z]{3}$/', 'different:origin'],
                'departureDate' => ['required', 'date', 'after_or_equal:today'],
                'returnDate' => ['nullable', 'date', 'after_or_equal:departureDate'],
                'passengers' => ['nullable', 'integer', 'min:1', 'max:9'],
                'cabinClass' => ['nullable', Rule::in(['economy', 'premium_economy', 'business', 'first'])],
                'nonStopOnly' => ['nullable', 'boolean'],
                'maxPrice' => ['nullable', 'numeric', 'min:0'],
                'airline' => ['nullable', 'string', 'max:100'],
            ], [
                'origin.size' => 'Choose a place from the suggestions, or enter its 3-letter code (for example Accra, Ghana - Kotoka Airport (ACC)).',
                'origin.regex' => 'Choose a place from the suggestions, or enter its 3-letter code (for example Accra, Ghana - Kotoka Airport (ACC)).',
                'destination.size' => 'Choose a place from the suggestions, or enter its 3-letter code (for example Luxembourg, Luxembourg - Findel Airport (LUX)).',
                'destination.regex' => 'Choose a place from the suggestions, or enter its 3-letter code (for example Luxembourg, Luxembourg - Findel Airport (LUX)).',
            ]);

            $slices = [[
                'origin' => strtoupper($validated['origin']),
                'destination' => strtoupper($validated['destination']),
                'departure_date' => $validated['departureDate'],
            ]];

            if (! empty($validated['returnDate'] ?? null)) {
                $slices[] = [
                    'origin' => strtoupper($validated['destination']),
                    'destination' => strtoupper($validated['origin']),
                    'departure_date' => $validated['returnDate'],
                ];
            }

            $passengerCount = (int) ($validated['passengers'] ?? 1);

            try {
                $result = $flights->driver()->searchOffers([
                    'slices' => $slices,
                    'passengers' => array_fill(0, $passengerCount, ['type' => 'adult']),
                    'cabin_class' => $validated['cabinClass'] ?? 'economy',
                ]);

                $offers = $this->sortAndFilter(
                    $result['offers'],
                    (bool) ($validated['nonStopOnly'] ?? false),
                    isset($validated['maxPrice']) && $validated['maxPrice'] !== ''
                        ? (float) $validated['maxPrice']
                        : null,
                    trim((string) ($validated['airline'] ?? '')),
                );
                $offerRequestId = $result['offer_request_id'];
            } catch (FlightGatewayException $exception) {
                $offers = [];
                $error = 'Flight search is unavailable right now. Please try again in a moment.';
            }
        }

        return Inertia::render('public/flights', [
            'offers' => $offers,
            'offerRequestId' => $offerRequestId,
            'searched' => $searched,
            'error' => $error,
            'filters' => $filters,
            // Resolved display labels ("Accra, Ghana - Kotoka Airport
            // (ACC)") for the submitted codes, when in the catalogue.
            'originPlace' => $catalogue->findByCode($filters['origin']),
            'destinationPlace' => $catalogue->findByCode($filters['destination']),
            'bookingBasePath' => $bookingBasePath,
        ]);
    }

    /**
     * Cheapest-first ordering (offers without a price last), then the
     * optional non-stop / max-price / airline filters, capped at 50
     * rendered results.
     *
     * @param  array<int, array<string, mixed>>  $offers
     * @return array<int, array<string, mixed>>
     */
    private function sortAndFilter(array $offers, bool $nonStopOnly, ?float $maxPrice, string $airline): array
    {
        $filtered = array_values(array_filter($offers, function (array $offer) use ($nonStopOnly, $maxPrice, $airline): bool {
            if ($nonStopOnly) {
                foreach ((array) ($offer['slices'] ?? []) as $slice) {
                    if ((int) ($slice['stops'] ?? 0) > 0) {
                        return false;
                    }
                }
            }

            if ($maxPrice !== null) {
                $amount = $offer['total_amount'] ?? null;

                if ($amount === null || (float) $amount > $maxPrice) {
                    return false;
                }
            }

            if ($airline !== '' && stripos((string) ($offer['owner_name'] ?? ''), $airline) === false) {
                return false;
            }

            return true;
        }));

        usort($filtered, function (array $a, array $b): int {
            $amountA = $a['total_amount'] ?? null;
            $amountB = $b['total_amount'] ?? null;

            if ($amountA === null && $amountB === null) {
                return 0;
            }

            if ($amountA === null) {
                return 1;
            }

            if ($amountB === null) {
                return -1;
            }

            return (float) $amountA <=> (float) $amountB;
        });

        return array_slice($filtered, 0, 50);
    }
}
