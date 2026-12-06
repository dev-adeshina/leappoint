<?php

use App\Models\FlightBooking;
use App\Models\User;
use Inertia\Testing\AssertableInertia as Assert;

beforeEach(function () {
    config(['duffel.default' => 'fake', 'duffel.payment_type' => 'card']);
});

function cardPassenger(): array
{
    return [
        'title' => 'mr',
        'gender' => 'm',
        'given_name' => 'Tony',
        'family_name' => 'Stark',
        'born_on' => '1980-07-24',
        'email' => 'tony@example.com',
        'phone_number' => '+442080160508',
    ];
}

test('the booking form receives a component client key in card mode', function () {
    $user = User::factory()->create();

    $this->actingAs($user)
        ->get('/customer/flights/book/fake-off-1')
        ->assertOk()
        ->assertInertia(fn (Assert $page) => $page
            ->component('customer/flight-book')
            ->where('componentClientKey', 'fake-component-client-key'),
        );
});

test('card bookings require a ready 3DS session', function () {
    $user = User::factory()->create();

    $this->actingAs($user)
        ->post('/customer/flights/book/fake-off-1', [
            'passengers' => [cardPassenger()],
        ])
        ->assertSessionHasErrors('threeDSecureSessionId');

    expect(FlightBooking::query()->count())->toBe(0);
});

test('an authorised card session completes the booking', function () {
    $user = User::factory()->create();

    $response = $this->actingAs($user)
        ->post('/customer/flights/book/fake-off-1', [
            'passengers' => [cardPassenger()],
            'threeDSecureSessionId' => 'fake-session-1',
            'cardLast4Digits' => '4242',
            'cardBrand' => 'visa',
        ]);

    $booking = FlightBooking::query()->firstOrFail();

    $response->assertRedirect('/customer/bookings/'.$booking->id);

    expect($booking->status)->toBe(FlightBooking::STATUS_CONFIRMED)
        ->and($booking->duffel_three_d_secure_session_id)->toBe('fake-session-1')
        ->and($booking->card_last_4_digits)->toBe('4242')
        ->and($booking->card_brand)->toBe('visa')
        ->and($booking->duffel_order_id)->toBe('fake-ord-1');
});

test('a declined card persists a failed booking', function () {
    config(['duffel.gateways.fake.card_outcome' => 'declined']);

    $user = User::factory()->create();

    $this->actingAs($user)
        ->post('/customer/flights/book/fake-off-1', [
            'passengers' => [cardPassenger()],
            'threeDSecureSessionId' => 'fake-session-1',
        ])
        ->assertSessionHasErrors('booking');

    $booking = FlightBooking::query()->firstOrFail();

    expect($booking->status)->toBe(FlightBooking::STATUS_FAILED)
        ->and($booking->failure_reason)->toContain('declined')
        ->and($booking->duffel_order_id)->toBeNull();
});

test('incomplete card authentication persists an action-required booking', function () {
    config(['duffel.gateways.fake.card_outcome' => 'requires_action']);

    $user = User::factory()->create();

    $this->actingAs($user)
        ->post('/customer/flights/book/fake-off-1', [
            'passengers' => [cardPassenger()],
            'threeDSecureSessionId' => 'fake-session-1',
        ])
        ->assertSessionHasErrors('booking');

    $booking = FlightBooking::query()->firstOrFail();

    expect($booking->status)->toBe(FlightBooking::STATUS_ACTION_REQUIRED)
        ->and($booking->duffel_three_d_secure_session_id)->toBe('fake-session-1');
});
