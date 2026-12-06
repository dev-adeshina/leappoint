<?php

use App\Jobs\SyncFlightBookingStatus;
use App\Models\FlightBooking;
use App\Support\Flights\DuffelGateway;
use App\Support\Flights\FlightBookingService;
use Illuminate\Http\Client\Request;
use Illuminate\Support\Facades\Http;

test('the subscribe command creates a subscription with config defaults', function () {
    config(['duffel.default' => 'fake']);

    $this->artisan('duffel:subscribe-webhooks', ['--url' => 'https://leappoint.example/webhooks/duffel'])
        ->assertSuccessful()
        ->expectsOutputToContain('fake-webhook-1')
        ->expectsOutputToContain('order.updated');
});

test('the subscribe command fails clearly without a configured URL', function () {
    config(['duffel.default' => 'fake', 'duffel.webhook_url' => null]);

    $this->artisan('duffel:subscribe-webhooks')
        ->assertFailed();
});

test('the Duffel gateway posts the subscription to /air/webhooks', function () {
    Http::fake([
        'api.duffel.com/air/webhooks' => Http::response([
            'data' => [
                'id' => 'wev_123',
                'url' => 'https://leappoint.example/webhooks/duffel',
                'events' => ['order.updated'],
            ],
        ], 201),
    ]);

    $gateway = new DuffelGateway([
        'api_key' => 'duffel_test_example',
        'base_url' => 'https://api.duffel.com',
        'timeout' => 5,
    ]);

    $subscription = $gateway->createWebhookSubscription(
        'https://leappoint.example/webhooks/duffel',
        ['order.updated'],
    );

    expect($subscription['id'])->toBe('wev_123');

    Http::assertSent(fn (Request $request) => str_contains($request->url(), '/air/webhooks')
        && ($request['data']['url'] ?? null) === 'https://leappoint.example/webhooks/duffel'
        && ($request['data']['events'][0] ?? null) === 'order.updated');
});

test('sync uses the gateway cancelled_at timestamp when present', function () {
    config([
        'duffel.default' => 'fake',
        'duffel.gateways.fake.order_cancelled' => true,
    ]);

    $booking = FlightBooking::factory()->create([
        'duffel_order_id' => 'fake-ord-1',
    ]);

    (new SyncFlightBookingStatus('fake-ord-1'))
        ->handle(app(FlightBookingService::class));

    $fresh = $booking->fresh();

    expect($fresh->status)->toBe(FlightBooking::STATUS_CANCELLED)
        ->and($fresh->cancelled_at?->format('Y-m-d H:i:s'))->toBe('2026-01-02 03:04:05');
});
