<?php

use App\Models\FlightBooking;
use App\Models\User;
use Inertia\Testing\AssertableInertia as Assert;

beforeEach(function () {
    config(['duffel.default' => 'fake', 'duffel.payment_type' => 'balance']);
});

function validPassenger(array $overrides = []): array
{
    return array_merge([
        'title' => 'mr',
        'gender' => 'm',
        'given_name' => 'Tony',
        'family_name' => 'Stark',
        'born_on' => '1980-07-24',
        'email' => 'tony@example.com',
        'phone_number' => '+442080160508',
    ], $overrides);
}

test('guests are sent to login instead of the booking form', function () {
    $this->get('/customer/flights/book/fake-off-1')
        ->assertRedirect('/customer/login');
});

test('customers can view the passenger form for an offer', function () {
    $user = User::factory()->create(['name' => 'Amara Okafor']);

    $this->actingAs($user)
        ->get('/customer/flights/book/fake-off-1?offerRequestId=fake-arf-1')
        ->assertOk()
        ->assertInertia(fn (Assert $page) => $page
            ->component('customer/flight-book')
            ->where('offer.id', 'fake-off-1')
            ->where('offerRequestId', 'fake-arf-1')
            ->where('leadPassenger.givenName', 'Amara')
            ->where('leadPassenger.familyName', 'Okafor')
            ->where('leadPassenger.email', $user->email),
        );
});

test('booking with valid passenger details confirms and persists the booking', function () {
    $user = User::factory()->create();

    $response = $this->actingAs($user)
        ->post('/customer/flights/book/fake-off-1', [
            'offerRequestId' => 'fake-arf-1',
            'passengers' => [validPassenger()],
        ]);

    $booking = FlightBooking::query()->firstOrFail();

    $response->assertRedirect('/customer/bookings/'.$booking->id);

    expect($booking->status)->toBe(FlightBooking::STATUS_CONFIRMED)
        ->and($booking->reference)->toStartWith('FLT-')
        ->and($booking->duffel_order_id)->toBe('fake-ord-1')
        ->and($booking->duffel_booking_reference)->toBe('FAKE01')
        ->and($booking->customer_user_id)->toBe($user->id)
        ->and($booking->booked_by_user_id)->toBe($user->id)
        ->and($booking->origin)->toBe('LHR')
        ->and($booking->destination)->toBe('JFK')
        ->and($booking->passengers_count)->toBe(1)
        ->and($booking->total_currency)->toBe('GBP')
        ->and($booking->confirmed_at)->not->toBeNull()
        ->and($booking->offer_snapshot['id'])->toBe('fake-off-1')
        ->and($booking->passenger_details[0]['given_name'])->toBe('Tony');
});

test('passenger count must match the fare', function () {
    $user = User::factory()->create();

    $this->actingAs($user)
        ->post('/customer/flights/book/fake-off-1', [
            'passengers' => [validPassenger(), validPassenger()],
        ])
        ->assertSessionHasErrors('passengers');

    expect(FlightBooking::query()->count())->toBe(0);
});

test('an expired fare is rejected before any booking is created', function () {
    config(['duffel.gateways.fake.expires_at' => now()->subMinute()->toIso8601String()]);

    $user = User::factory()->create();

    $this->actingAs($user)
        ->post('/customer/flights/book/fake-off-1', [
            'passengers' => [validPassenger()],
        ])
        ->assertSessionHasErrors('offer');

    expect(FlightBooking::query()->count())->toBe(0);
});

test('gateway order failures persist a failed booking', function () {
    config(['duffel.gateways.fake.fail_create_order' => true]);

    $user = User::factory()->create();

    $this->actingAs($user)
        ->post('/customer/flights/book/fake-off-1', [
            'passengers' => [validPassenger()],
        ])
        ->assertSessionHasErrors('booking');

    $booking = FlightBooking::query()->firstOrFail();

    expect($booking->status)->toBe(FlightBooking::STATUS_FAILED)
        ->and($booking->failure_reason)->toContain('order creation failed')
        ->and($booking->duffel_order_id)->toBeNull();
});

test('invalid passenger details are rejected', function () {
    $user = User::factory()->create();

    $this->actingAs($user)
        ->post('/customer/flights/book/fake-off-1', [
            'passengers' => [validPassenger([
                'born_on' => now()->addDay()->toDateString(),
                'phone_number' => '07123456789',
                'email' => 'not-an-email',
            ])],
        ])
        ->assertSessionHasErrors([
            'passengers.0.born_on',
            'passengers.0.phone_number',
            'passengers.0.email',
        ]);
});

test('customers can view their booking but other customers cannot', function () {
    $owner = User::factory()->create();
    $booking = FlightBooking::factory()->create([
        'customer_user_id' => $owner->id,
        'booked_by_user_id' => $owner->id,
    ]);

    $this->actingAs($owner)
        ->get("/customer/bookings/{$booking->id}")
        ->assertOk()
        ->assertInertia(fn (Assert $page) => $page
            ->component('customer/flight-booking-detail')
            ->where('booking.reference', $booking->reference)
            ->where('booking.status', 'confirmed'),
        );

    $this->actingAs(User::factory()->create())
        ->get("/customer/bookings/{$booking->id}")
        ->assertForbidden();
});

test('the bookings list only shows the signed-in user’s bookings', function () {
    $user = User::factory()->create();
    FlightBooking::factory()->create([
        'customer_user_id' => $user->id,
        'booked_by_user_id' => $user->id,
    ]);
    FlightBooking::factory()->create();

    $this->actingAs($user)
        ->get('/customer/bookings')
        ->assertOk()
        ->assertInertia(fn (Assert $page) => $page
            ->component('customer/bookings')
            ->has('bookings', 1),
        );
});
