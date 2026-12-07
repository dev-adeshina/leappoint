<?php

use Illuminate\Support\Facades\Http;
use Inertia\Testing\AssertableInertia as Assert;

beforeEach(function () {
    config(['duffel.default' => 'fake']);
});

test('flights page renders an empty search form without searching', function () {
    $this->get('/flights')
        ->assertOk()
        ->assertInertia(fn (Assert $page) => $page
            ->component('public/flights')
            ->where('searched', false)
            ->where('offers', null)
        );
});

test('searching returns gateway offers', function () {
    $date = now()->addDays(14)->toDateString();

    $this->get('/flights?'.http_build_query([
        'origin' => 'LHR',
        'destination' => 'JFK',
        'departureDate' => $date,
        'passengers' => 2,
        'cabinClass' => 'economy',
    ]))
        ->assertOk()
        ->assertInertia(fn (Assert $page) => $page
            ->component('public/flights')
            ->where('searched', true)
            ->where('filters.origin', 'LHR')
            ->where('filters.destination', 'JFK')
            ->where('offerRequestId', 'fake-arf-1')
            ->has('offers', 2)
            ->where('offers.0.owner_name', 'Fake Air')
            ->where('offers.0.slices.0.origin_code', 'LHR')
            // Cheapest first: the £142.60 one-stop offer precedes £184.20 direct.
            ->where('offers.0.slices.0.stops', 1)
            ->where('offers.1.slices.0.stops', 0),
        );
});

test('a return date produces outbound and inbound slices', function () {
    $departure = now()->addDays(14)->toDateString();
    $return = now()->addDays(21)->toDateString();

    $this->get('/flights?'.http_build_query([
        'origin' => 'LHR',
        'destination' => 'JFK',
        'departureDate' => $departure,
        'returnDate' => $return,
    ]))
        ->assertOk()
        ->assertInertia(fn (Assert $page) => $page
            ->has('offers.0.slices', 2)
            ->where('offers.0.slices.1.origin_code', 'JFK')
            ->where('offers.0.slices.1.destination_code', 'LHR'),
        );
});

test('invalid search parameters are rejected', function () {
    $this->get('/flights?'.http_build_query([
        'origin' => 'LH',
        'destination' => 'JFK',
        'departureDate' => now()->subDay()->toDateString(),
    ]))
        ->assertSessionHasErrors(['origin', 'departureDate']);
});

test('gateway failures render an error instead of a 500', function () {
    config(['duffel.gateways.fake.fail' => true]);

    $this->get('/flights?'.http_build_query([
        'origin' => 'LHR',
        'destination' => 'JFK',
        'departureDate' => now()->addDays(14)->toDateString(),
    ]))
        ->assertOk()
        ->assertInertia(fn (Assert $page) => $page
            ->where('offers', [])
            ->where('error', 'Flight search is unavailable right now. Please try again in a moment.'),
        );
});

test('place suggestions resolve by country, city, airport name and code', function () {
    foreach (['Ghana', 'Accra', 'Kotoka', 'acc', 'ACC'] as $query) {
        $this->getJson('/flights/airports?q='.urlencode($query))
            ->assertOk()
            ->assertJsonPath('places.0.code', 'ACC')
            ->assertJsonPath('places.0.label', 'Accra, Ghana - Kotoka Airport (ACC)');
    }

    $this->getJson('/flights/airports?q=Luxembourg')
        ->assertOk()
        ->assertJsonPath('places.0.code', 'LUX')
        ->assertJsonPath('places.0.label', 'Luxembourg, Luxembourg - Findel Airport (LUX)');

    // A country query lists that country's airports.
    $this->getJson('/flights/airports?q=Ghana')
        ->assertOk()
        ->assertJsonPath('places.1.code', 'KMS')
        ->assertJsonPath('places.2.code', 'TKD');
});

test('place suggestions require a query of at least two characters', function () {
    $this->getJson('/flights/airports?q=A')->assertUnprocessable();
    $this->getJson('/flights/airports')->assertUnprocessable();
});

test('place suggestions fall back to the catalogue when live suggestions fail', function () {
    config(['duffel.default' => 'duffel', 'duffel.api_key' => 'duffel_test_example']);

    Http::fake([
        'api.duffel.com/places/suggestions*' => Http::response(['errors' => [['detail' => 'Boom']]], 500),
    ]);

    $this->getJson('/flights/airports?q=Ghana')
        ->assertOk()
        ->assertJsonPath('places.0.code', 'ACC');
});

test('searching Accra to Luxembourg by code labels both places', function () {
    $date = now()->addDays(14)->toDateString();

    $this->get('/flights?'.http_build_query([
        'origin' => 'ACC',
        'destination' => 'LUX',
        'departureDate' => $date,
    ]))
        ->assertOk()
        ->assertInertia(fn (Assert $page) => $page
            ->component('public/flights')
            ->where('originPlace.code', 'ACC')
            ->where('originPlace.label', 'Accra, Ghana - Kotoka Airport (ACC)')
            ->where('destinationPlace.code', 'LUX')
            ->where('destinationPlace.label', 'Luxembourg, Luxembourg - Findel Airport (LUX)')
            ->where('offers.0.slices.0.origin_code', 'ACC')
            ->where('offers.0.slices.0.destination_code', 'LUX'),
        );
});

test('non-stop, max-price and airline filters narrow the results', function () {
    $date = now()->addDays(14)->toDateString();

    $this->get('/flights?'.http_build_query([
        'origin' => 'LHR',
        'destination' => 'JFK',
        'departureDate' => $date,
        'nonStopOnly' => '1',
    ]))
        ->assertOk()
        ->assertInertia(fn (Assert $page) => $page
            ->has('offers', 1)
            ->where('offers.0.slices.0.stops', 0)
            ->where('filters.nonStopOnly', true),
        );

    $this->get('/flights?'.http_build_query([
        'origin' => 'LHR',
        'destination' => 'JFK',
        'departureDate' => $date,
        'maxPrice' => '150',
    ]))
        ->assertOk()
        ->assertInertia(fn (Assert $page) => $page
            ->has('offers', 1)
            ->where('offers.0.total_amount', '142.60'),
        );

    $this->get('/flights?'.http_build_query([
        'origin' => 'LHR',
        'destination' => 'JFK',
        'departureDate' => $date,
        'airline' => 'Nope Air',
    ]))
        ->assertOk()
        ->assertInertia(fn (Assert $page) => $page
            ->has('offers', 0),
        );
});
