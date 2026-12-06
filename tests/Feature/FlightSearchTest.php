<?php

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
            ->where('preview', true),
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
