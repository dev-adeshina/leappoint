<?php

namespace App\Http\Controllers;

use App\Support\Flights\Exceptions\FlightGatewayException;
use App\Support\Flights\FlightGatewayManager;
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
    public function index(Request $request, FlightGatewayManager $flights): Response
    {
        return $this->search($request, $flights, '/customer/flights/book');
    }

    /**
     * Provider workspace search: same results page, but booking leads
     * into the provider-assisted flow.
     */
    public function providerIndex(Request $request, FlightGatewayManager $flights): Response
    {
        return $this->search($request, $flights, '/provider/flights/book');
    }

    private function search(Request $request, FlightGatewayManager $flights, string $bookingBasePath): Response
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
            // Honest labelling: fake-driver results and Duffel test-mode
            // results are preview inventory, not bookable live fares.
            'preview' => $flights->isPreview(),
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
