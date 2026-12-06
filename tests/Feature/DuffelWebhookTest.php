<?php

use App\Jobs\SyncFlightBookingStatus;
use App\Models\FlightBooking;
use App\Support\Flights\FlightBookingService;
use Illuminate\Support\Facades\Queue;

function signedDuffelPayload(array $payload, string $secret): array
{
    $raw = json_encode($payload);
    $timestamp = (string) time();
    $signature = hash_hmac('sha256', $timestamp.'.'.$raw, $secret);

    return [$raw, 't='.$timestamp.',v1='.$signature];
}

test('valid signed order webhooks queue a status sync', function () {
    Queue::fake();
    config(['duffel.webhook_secret' => 'whsec_test']);

    $booking = FlightBooking::factory()->create([
        'duffel_order_id' => 'ord_123',
    ]);

    [$raw, $header] = signedDuffelPayload([
        'type' => 'order.updated',
        'data' => ['object' => ['id' => 'ord_123']],
    ], 'whsec_test');

    $this->call('POST', '/webhooks/duffel', [], [], [], [
        'CONTENT_TYPE' => 'application/json',
        'HTTP_X_DUFFEL_SIGNATURE' => $header,
    ], $raw)
        ->assertOk()
        ->assertJson(['success' => true]);

    Queue::assertPushed(SyncFlightBookingStatus::class, fn ($job) => $job->duffelOrderId === 'ord_123');
    expect($booking->exists)->toBeTrue();
});

test('unsigned webhooks are rejected when a secret is configured', function () {
    Queue::fake();
    config(['duffel.webhook_secret' => 'whsec_test']);

    $this->postJson('/webhooks/duffel', [
        'type' => 'order.updated',
        'data' => ['object' => ['id' => 'ord_123']],
    ])->assertUnauthorized();

    Queue::assertNothingPushed();
});

test('webhooks for unknown orders are acknowledged without work', function () {
    Queue::fake();

    $this->postJson('/webhooks/duffel', [
        'type' => 'order.updated',
        'data' => ['object' => ['id' => 'ord_unknown']],
    ])->assertOk()->assertJson(['success' => true]);

    Queue::assertNothingPushed();
});

test('the sync job reconciles a booking from the gateway', function () {
    config([
        'duffel.default' => 'fake',
        'duffel.gateways.fake.order_cancelled' => true,
    ]);

    $booking = FlightBooking::factory()->create([
        'duffel_order_id' => 'fake-ord-1',
    ]);

    (new SyncFlightBookingStatus('fake-ord-1'))->handle(app(FlightBookingService::class));

    expect($booking->fresh()->status)->toBe(FlightBooking::STATUS_CANCELLED);
});
