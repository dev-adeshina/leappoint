<?php

use App\Models\FlightBooking;
use App\Models\ProviderAccount;
use App\Models\ProviderClient;
use App\Models\User;
use Inertia\Testing\AssertableInertia as Assert;

beforeEach(function () {
    config(['duffel.default' => 'fake', 'duffel.payment_type' => 'balance']);
});

test('providers can view the assisted booking form with their clients', function () {
    $account = ProviderAccount::factory()->create();
    $client = ProviderClient::factory()->create([
        'provider_account_id' => $account->id,
        'name' => 'Pepper Potts',
    ]);

    $this->actingAs($account->owner)
        ->get('/provider/flights/book/fake-off-1')
        ->assertOk()
        ->assertInertia(fn (Assert $page) => $page
            ->component('provider/flight-book')
            ->has('clients', 1)
            ->where('clients.0.id', (string) $client->id)
            ->where('clients.0.name', 'Pepper Potts'),
        );
});

test('providers can book a flight for their client', function () {
    $account = ProviderAccount::factory()->create();
    $clientUser = User::factory()->create();
    $client = ProviderClient::factory()->create([
        'provider_account_id' => $account->id,
        'user_id' => $clientUser->id,
    ]);

    $response = $this->actingAs($account->owner)
        ->post('/provider/flights/book/fake-off-1', [
            'offerRequestId' => 'fake-arf-1',
            'providerClientId' => $client->id,
            'passengers' => [[
                'title' => 'mrs',
                'gender' => 'f',
                'given_name' => 'Pepper',
                'family_name' => 'Potts',
                'born_on' => '1983-11-02',
                'email' => 'pepper@example.com',
                'phone_number' => '+442080160509',
            ]],
        ]);

    $booking = FlightBooking::query()->firstOrFail();

    $response->assertRedirect('/provider/bookings/'.$booking->id);

    expect($booking->status)->toBe(FlightBooking::STATUS_CONFIRMED)
        ->and($booking->provider_account_id)->toBe($account->id)
        ->and($booking->provider_client_id)->toBe($client->id)
        ->and($booking->customer_user_id)->toBe($clientUser->id)
        ->and($booking->booked_by_user_id)->toBe($account->owner->id);
});

test('providers cannot book for another provider’s client', function () {
    $account = ProviderAccount::factory()->create();
    $foreignClient = ProviderClient::factory()->create();

    $this->actingAs($account->owner)
        ->post('/provider/flights/book/fake-off-1', [
            'providerClientId' => $foreignClient->id,
            'passengers' => [[
                'title' => 'mr',
                'gender' => 'm',
                'given_name' => 'Tony',
                'family_name' => 'Stark',
                'born_on' => '1980-07-24',
                'email' => 'tony@example.com',
                'phone_number' => '+442080160508',
            ]],
        ])
        ->assertForbidden();

    expect(FlightBooking::query()->count())->toBe(0);
});

test('provider bookings list only shows their accounts’ bookings', function () {
    $account = ProviderAccount::factory()->create();
    FlightBooking::factory()->providerAssisted()->create([
        'provider_account_id' => $account->id,
    ]);
    FlightBooking::factory()->providerAssisted()->create();

    $this->actingAs($account->owner)
        ->get('/provider/bookings')
        ->assertOk()
        ->assertInertia(fn (Assert $page) => $page
            ->component('provider/bookings')
            ->has('bookings', 1),
        );
});

test('provider search uses the provider booking path', function () {
    $account = ProviderAccount::factory()->create();
    $date = now()->addDays(14)->toDateString();

    $this->actingAs($account->owner)
        ->get('/provider/flights?'.http_build_query([
            'origin' => 'LHR',
            'destination' => 'JFK',
            'departureDate' => $date,
        ]))
        ->assertOk()
        ->assertInertia(fn (Assert $page) => $page
            ->where('bookingBasePath', '/provider/flights/book')
            ->has('offers', 2),
        );
});

test('customers can cancel a confirmed booking and the refund is recorded', function () {
    config(['duffel.gateways.fake.fail_create_order' => false]);

    $user = User::factory()->create();
    $booking = FlightBooking::factory()->create([
        'customer_user_id' => $user->id,
        'booked_by_user_id' => $user->id,
        'duffel_order_id' => 'fake-ord-1',
    ]);

    $this->actingAs($user)
        ->post("/customer/bookings/{$booking->id}/cancel")
        ->assertRedirect();

    $fresh = $booking->fresh();

    expect($fresh->status)->toBe(FlightBooking::STATUS_CANCELLED)
        ->and($fresh->cancelled_at)->not->toBeNull()
        ->and((float) $fresh->refund_amount)->toBe(184.20)
        ->and($fresh->refund_currency)->toBe('GBP');
});

test('pending bookings cannot be cancelled', function () {
    $user = User::factory()->create();
    $booking = FlightBooking::factory()->pending()->create([
        'customer_user_id' => $user->id,
        'booked_by_user_id' => $user->id,
    ]);

    $this->actingAs($user)
        ->post("/customer/bookings/{$booking->id}/cancel")
        ->assertSessionHasErrors('booking');

    expect($booking->fresh()->status)->toBe(FlightBooking::STATUS_PENDING);
});

test('syncing a booking reflects a gateway-side cancellation', function () {
    config(['duffel.gateways.fake.order_cancelled' => true]);

    $user = User::factory()->create();
    $booking = FlightBooking::factory()->create([
        'customer_user_id' => $user->id,
        'booked_by_user_id' => $user->id,
        'duffel_order_id' => 'fake-ord-1',
    ]);

    $this->actingAs($user)
        ->post("/customer/bookings/{$booking->id}/sync")
        ->assertRedirect();

    expect($booking->fresh()->status)->toBe(FlightBooking::STATUS_CANCELLED);
});
