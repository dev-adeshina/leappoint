<?php

use App\Support\Flights\DuffelStaysGateway;
use Illuminate\Http\Client\Request;
use Illuminate\Support\Facades\Http;

function staysGateway(): DuffelStaysGateway
{
    return new DuffelStaysGateway([
        'api_key' => 'duffel_test_example',
        'base_url' => 'https://api.duffel.com',
        'timeout' => 5,
    ]);
}

test('stay search posts coordinates and normalises results', function () {
    Http::fake([
        'api.duffel.com/stays/search' => Http::response([
            'data' => [
                'search_results' => [[
                    'id' => 'sre_1',
                    'accommodation' => [
                        'id' => 'acc_1',
                        'name' => 'The Marble Arch Hotel',
                        'rating' => 4,
                        'location' => ['address' => ['line_one' => '1 Test Street', 'city' => 'London']],
                        'images' => [['url' => 'https://example.com/a.jpg']],
                    ],
                    'cheapest_rate' => ['id' => 'rat_0', 'total_amount' => '240.00', 'total_currency' => 'GBP'],
                ]],
            ],
        ]),
    ]);

    $results = staysGateway()->searchStays([
        'location' => ['latitude' => 51.5072, 'longitude' => -0.1276, 'radius' => 5],
        'check_in_date' => '2027-01-05',
        'check_out_date' => '2027-01-07',
        'guests' => [['type' => 'adult']],
        'rooms' => 1,
    ]);

    expect($results)->toHaveCount(1)
        ->and($results[0]['accommodation']['name'])->toBe('The Marble Arch Hotel')
        ->and($results[0]['accommodation']['address'])->toContain('London')
        ->and($results[0]['cheapest_rate']['total_amount'])->toBe('240.00');

    Http::assertSent(fn (Request $request) => str_contains($request->url(), '/stays/search')
        && ($request['data']['location']['geographic_coordinates']['latitude'] ?? null) === 51.5072
        && ($request['data']['check_in_date'] ?? null) === '2027-01-05');
});

test('rates, quote and booking payloads follow the stays flow', function () {
    Http::fake([
        'api.duffel.com/stays/search_results/sre_1/actions/fetch_all_rates' => Http::response([
            'data' => ['rooms' => [[
                'id' => 'room_1',
                'name' => 'Standard Queen',
                'rates' => [[
                    'id' => 'rat_1',
                    'total_amount' => '240.00',
                    'total_currency' => 'GBP',
                    'board_type' => 'breakfast_included',
                    'refundable' => true,
                    'cancellation_timeline' => [['deadline' => '2027-01-03T12:00:00Z', 'description' => 'Free cancellation.']],
                ]],
            ]]],
        ]),
        'api.duffel.com/stays/quotes' => Http::response([
            'data' => [
                'id' => 'que_1',
                'total_amount' => '240.00',
                'total_currency' => 'GBP',
                'expires_at' => '2027-01-01T00:00:00Z',
                'rate' => ['id' => 'rat_1', 'total_amount' => '240.00', 'total_currency' => 'GBP', 'refundable' => true],
                'accommodation' => ['id' => 'acc_1', 'name' => 'The Marble Arch Hotel'],
            ],
        ], 201),
        'api.duffel.com/stays/bookings' => Http::response([
            'data' => [
                'id' => 'bok_1',
                'total_amount' => '240.00',
                'total_currency' => 'GBP',
                'confirmed_at' => '2026-12-06T04:00:00Z',
            ],
        ], 201),
        'api.duffel.com/stays/bookings/bok_1/actions/cancel' => Http::response([
            'data' => ['id' => 'bok_1', 'refund_amount' => '240.00', 'refund_currency' => 'GBP'],
        ]),
    ]);

    $rooms = staysGateway()->fetchRates('sre_1');

    expect($rooms[0]['rates'][0]['refundable'])->toBeTrue()
        ->and($rooms[0]['rates'][0]['cancellation_timeline'][0]['deadline'])->toBe('2027-01-03T12:00:00Z');

    $quote = staysGateway()->createQuote('rat_1');

    expect($quote['id'])->toBe('que_1')
        ->and($quote['rate']['id'])->toBe('rat_1');

    $booking = staysGateway()->createBooking([
        'quote_id' => 'que_1',
        'phone_number' => '+442080160509',
        'email' => 'amelia@example.com',
        'guests' => [['given_name' => 'Amelia', 'family_name' => 'Earhart', 'born_on' => '1987-07-24']],
        'payments' => [[
            'type' => 'card',
            'currency' => 'GBP',
            'amount' => '240.00',
            'three_d_secure_session_id' => 'tds_1',
        ]],
    ]);

    expect($booking['id'])->toBe('bok_1');

    Http::assertSent(fn (Request $request) => str_contains($request->url(), '/stays/bookings')
        && ($request['data']['quote_id'] ?? null) === 'que_1'
        && ($request['data']['payments'][0]['three_d_secure_session_id'] ?? null) === 'tds_1');

    $cancellation = staysGateway()->cancelBooking('bok_1');

    expect($cancellation['refund_amount'])->toBe('240.00');
});
