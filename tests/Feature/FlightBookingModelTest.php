<?php

use App\Models\FlightBooking;
use App\Models\ProviderClient;
use App\Models\User;

test('flight bookings use the required status set', function () {
    expect(FlightBooking::statuses())->toBe([
        'pending',
        'confirmed',
        'failed',
        'cancelled',
        'action-required',
    ]);
});

test('factory defaults to a confirmed customer booking', function () {
    $booking = FlightBooking::factory()->create();

    expect($booking->status)->toBe(FlightBooking::STATUS_CONFIRMED)
        ->and($booking->reference)->toStartWith('FLT-')
        ->and($booking->duffel_order_id)->not->toBeNull()
        ->and($booking->bookedBy)->toBeInstanceOf(User::class)
        ->and($booking->customer)->toBeInstanceOf(User::class)
        ->and($booking->providerAccount)->toBeNull();
});

test('pending bookings have no Duffel order yet', function () {
    $booking = FlightBooking::factory()->pending()->create();

    expect($booking->status)->toBe(FlightBooking::STATUS_PENDING)
        ->and($booking->duffel_order_id)->toBeNull()
        ->and($booking->expires_at)->not->toBeNull();
});

test('provider-assisted bookings link a provider client', function () {
    $client = ProviderClient::factory()->create();

    $booking = FlightBooking::factory()->providerAssisted()->create([
        'provider_client_id' => $client->id,
        'provider_account_id' => $client->provider_account_id,
    ]);

    expect($booking->providerClient->is($client))->toBeTrue()
        ->and($booking->providerAccount->is($client->providerAccount))->toBeTrue();
});
