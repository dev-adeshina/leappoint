<?php

use App\Support\Flights\DuffelGateway;
use App\Support\Flights\Exceptions\FlightGatewayException;
use Illuminate\Http\Client\Request;
use Illuminate\Support\Facades\Http;

function duffelGateway(): DuffelGateway
{
    return new DuffelGateway([
        'api_key' => 'duffel_test_example',
        'base_url' => 'https://api.duffel.com',
        'timeout' => 5,
    ]);
}

function duffelOfferFixture(): array
{
    return [
        'id' => 'off_123',
        'owner' => ['name' => 'British Airways'],
        'total_amount' => '412.20',
        'total_currency' => 'GBP',
        'expires_at' => '2026-12-20T10:00:00Z',
        'passengers' => [
            ['id' => 'pas_1', 'type' => 'adult', 'cabin_class' => 'economy'],
        ],
        'slices' => [[
            'origin' => ['iata_code' => 'LHR', 'name' => 'London Heathrow'],
            'destination' => ['iata_code' => 'JFK', 'name' => 'New York JFK'],
            'duration' => 'PT8H5M',
            'segments' => [[
                'id' => 'seg_1',
                'origin' => ['iata_code' => 'LHR', 'name' => 'London Heathrow'],
                'destination' => ['iata_code' => 'JFK', 'name' => 'New York JFK'],
                'departing_at' => '2026-12-20T09:00:00Z',
                'arriving_at' => '2026-12-20T12:05:00Z',
                'duration' => 'PT8H5M',
                'marketing_carrier' => ['iata_code' => 'BA', 'name' => 'British Airways'],
                'marketing_carrier_flight_number' => '117',
                'operating_carrier' => ['iata_code' => 'BA', 'name' => 'British Airways'],
            ]],
        ]],
    ];
}

test('search creates an offer request and normalises the offers', function () {
    Http::fake([
        'api.duffel.com/air/offer_requests' => Http::response(['data' => ['id' => 'arf_123']], 201),
        'api.duffel.com/air/offers*' => Http::response(['data' => [duffelOfferFixture()]]),
    ]);

    $result = duffelGateway()->searchOffers([
        'slices' => [['origin' => 'LHR', 'destination' => 'JFK', 'departure_date' => '2026-12-20']],
        'passengers' => [['type' => 'adult']],
        'cabin_class' => 'economy',
    ]);

    expect($result['offer_request_id'])->toBe('arf_123')
        ->and($result['offers'])->toHaveCount(1)
        ->and($result['offers'][0]['id'])->toBe('off_123')
        ->and($result['offers'][0]['owner_name'])->toBe('British Airways')
        ->and($result['offers'][0]['total_amount'])->toBe('412.20')
        ->and($result['offers'][0]['slices'][0]['duration_label'])->toBe('8h 5m')
        ->and($result['offers'][0]['slices'][0]['stops'])->toBe(0)
        ->and($result['offers'][0]['slices'][0]['segments'][0]['flight_number'])->toBe('BA117');

    Http::assertSent(function (Request $request) {
        return str_contains($request->url(), '/air/offer_requests')
            && $request->hasHeader('Authorization', 'Bearer duffel_test_example')
            && $request->hasHeader('Duffel-Version', 'v2')
            && ($request['data']['slices'][0]['origin'] ?? null) === 'LHR'
            && ($request['data']['passengers'][0]['type'] ?? null) === 'adult'
            && ($request['data']['cabin_class'] ?? null) === 'economy';
    });
});

test('place suggestions normalise Duffel places with country names', function () {
    Http::fake([
        'api.duffel.com/places/suggestions*' => Http::response([
            'data' => [
                [
                    'type' => 'airport',
                    'name' => 'Kotoka International',
                    'iata_code' => 'ACC',
                    'iata_country_code' => 'GH',
                    'city_name' => 'Accra',
                ],
                [
                    'type' => 'city',
                    'name' => 'London',
                    'iata_code' => 'LON',
                    'iata_country_code' => 'GB',
                    'city_name' => null,
                ],
            ],
        ]),
    ]);

    $places = duffelGateway()->suggestPlaces('Accra');

    expect($places[0]['code'])->toBe('ACC')
        ->and($places[0]['city'])->toBe('Accra')
        ->and($places[0]['country'])->toBe('Ghana')
        ->and($places[0]['label'])->toBe('Accra, Ghana - Kotoka International (ACC)')
        ->and($places[1]['type'])->toBe('city')
        ->and($places[1]['label'])->toBe('London, United Kingdom - All airports (LON)');

    Http::assertSent(fn (Request $request) => str_contains($request->url(), '/places/suggestions')
        && str_contains($request->url(), 'query=Accra')
        && $request->hasHeader('Duffel-Version', 'v2'));
});

test('search surfaces Duffel error details', function () {
    Http::fake([
        'api.duffel.com/air/offer_requests' => Http::response([
            'errors' => [['title' => 'Invalid request', 'detail' => 'Invalid airport code']],
        ], 422),
    ]);

    duffelGateway()->searchOffers([
        'slices' => [['origin' => 'XXX', 'destination' => 'JFK', 'departure_date' => '2026-12-20']],
        'passengers' => [['type' => 'adult']],
    ]);
})->throws(FlightGatewayException::class, 'Invalid airport code');

test('orders can be created, fetched and cancelled', function () {
    Http::fake([
        'api.duffel.com/air/orders' => Http::response([
            'data' => [
                'id' => 'ord_123',
                'booking_reference' => 'ABC123',
                'total_amount' => '412.20',
                'total_currency' => 'GBP',
            ],
        ], 201),
        'api.duffel.com/air/order_cancellations' => Http::response([
            'data' => ['id' => 'cxl_123', 'refund_amount' => '300.00', 'refund_currency' => 'GBP'],
        ], 201),
        'api.duffel.com/air/order_cancellations/cxl_123/actions/confirm*' => Http::response([
            'data' => ['id' => 'cxl_123', 'refund_amount' => '300.00', 'refund_currency' => 'GBP'],
        ]),
        'api.duffel.com/air/orders/ord_123*' => Http::response([
            'data' => [
                'id' => 'ord_123',
                'booking_reference' => 'ABC123',
                'total_amount' => '412.20',
                'total_currency' => 'GBP',
            ],
        ]),
        'api.duffel.com/air/offers/off_123*' => Http::response(['data' => duffelOfferFixture()]),
    ]);

    $order = duffelGateway()->createOrder([
        'offer_id' => 'off_123',
        'passengers' => [[
            'id' => 'pas_1',
            'title' => 'mr',
            'gender' => 'm',
            'given_name' => 'Tony',
            'family_name' => 'Stark',
            'born_on' => '1980-07-24',
            'email' => 'tony@example.com',
            'phone_number' => '+442080160508',
        ]],
        'payments' => [['type' => 'balance', 'currency' => 'GBP', 'amount' => '412.20']],
    ]);

    expect($order['id'])->toBe('ord_123')
        ->and($order['booking_reference'])->toBe('ABC123')
        ->and(duffelGateway()->getOrder('ord_123')['id'])->toBe('ord_123')
        ->and(duffelGateway()->getOffer('off_123')['owner_name'])->toBe('British Airways');

    $cancellation = duffelGateway()->cancelOrder('ord_123');

    expect($cancellation['cancellation_id'])->toBe('cxl_123')
        ->and($cancellation['refund_amount'])->toBe('300.00')
        ->and($cancellation['refund_currency'])->toBe('GBP');

    Http::assertSent(fn (Request $request) => str_contains($request->url(), '/air/orders')
        && ($request['data']['selected_offers'][0] ?? null) === 'off_123'
        && ($request['data']['passengers'][0]['given_name'] ?? null) === 'Tony'
        && ($request['data']['payments'][0]['type'] ?? null) === 'balance',
    );
});

test('component client keys are created via the identity endpoint', function () {
    Http::fake([
        'api.duffel.com/identity/component_client_keys' => Http::response([
            'data' => ['component_client_key' => 'client-key-123'],
        ], 201),
    ]);

    expect(duffelGateway()->createComponentClientKey())->toBe('client-key-123');

    Http::assertSent(fn (Request $request) => str_contains($request->url(), '/identity/component_client_keys')
        && $request->hasHeader('Authorization', 'Bearer duffel_test_example')
        && $request->hasHeader('Duffel-Version', 'v2'));
});

test('card orders send the three_d_secure_session_id', function () {
    Http::fake([
        'api.duffel.com/air/orders' => Http::response([
            'data' => [
                'id' => 'ord_card',
                'booking_reference' => 'CARD01',
                'total_amount' => '412.20',
                'total_currency' => 'GBP',
            ],
        ], 201),
    ]);

    $order = duffelGateway()->createOrder([
        'offer_id' => 'off_123',
        'passengers' => [[
            'id' => 'pas_1',
            'title' => 'mr',
            'gender' => 'm',
            'given_name' => 'Tony',
            'family_name' => 'Stark',
            'born_on' => '1980-07-24',
            'email' => 'tony@example.com',
            'phone_number' => '+442080160508',
        ]],
        'payments' => [[
            'type' => 'card',
            'currency' => 'GBP',
            'amount' => '412.20',
            'three_d_secure_session_id' => 'tds_123',
        ]],
    ]);

    expect($order['id'])->toBe('ord_card');

    Http::assertSent(fn (Request $request) => ($request['data']['payments'][0]['type'] ?? null) === 'card'
        && ($request['data']['payments'][0]['three_d_secure_session_id'] ?? null) === 'tds_123');
});
