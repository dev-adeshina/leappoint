<?php

use App\Jobs\SyncHotelBookingStatus;
use App\Models\HotelBooking;
use App\Models\ProviderAccount;
use App\Models\ProviderClient;
use App\Models\User;
use Illuminate\Support\Facades\Queue;
use Inertia\Testing\AssertableInertia as Assert;

beforeEach(function () {
    config(['stays.default' => 'fake', 'duffel.payment_type' => 'card']);
});

function validGuests(): array
{
    return [[
        'given_name' => 'Amelia',
        'family_name' => 'Earhart',
        'born_on' => '1987-07-24',
    ]];
}

function bookingPayload(array $overrides = []): array
{
    return array_merge([
        'quoteId' => 'fake-quote-1',
        'searchResultId' => 'fake-sr-1',
        'guestsCount' => 1,
        'roomsCount' => 1,
        'guests' => validGuests(),
        'email' => 'amelia@example.com',
        'phone_number' => '+442080160509',
        'threeDSecureSessionId' => 'fake-session-1',
        'cardLast4Digits' => '4242',
        'cardBrand' => 'visa',
    ], $overrides);
}

test('public stay search returns fake results in card mode with preview labelling', function () {
    $this->get('/stays?'.http_build_query([
        'destination' => 'London, United Kingdom',
        'checkInDate' => now()->addDays(30)->toDateString(),
        'checkOutDate' => now()->addDays(32)->toDateString(),
        'guests' => 2,
        'rooms' => 1,
    ]))
        ->assertOk()
        ->assertInertia(fn (Assert $page) => $page
            ->component('public/stays')
            ->where('preview', true)
            ->has('results', 2)
            ->where('results.0.accommodation.name', 'The Marble Arch Hotel'),
        );
});

test('rates page lists rooms and rates', function () {
    $this->get('/stays/fake-sr-1/rates')
        ->assertOk()
        ->assertInertia(fn (Assert $page) => $page
            ->component('public/stay-rates')
            ->has('rooms', 1)
            ->where('rooms.0.rates.0.refundable', true),
        );
});

test('customers can book a hotel with an authorised card session', function () {
    $user = User::factory()->create();

    $response = $this->actingAs($user)
        ->post('/customer/stays/book/fake-rate-1', bookingPayload());

    $booking = HotelBooking::query()->firstOrFail();

    $response->assertRedirect('/customer/stays/'.$booking->id);

    expect($booking->status)->toBe(HotelBooking::STATUS_CONFIRMED)
        ->and($booking->reference)->toStartWith('HTL-')
        ->and($booking->duffel_booking_id)->toBe('fake-bok-1')
        ->and($booking->duffel_three_d_secure_session_id)->toBe('fake-session-1')
        ->and($booking->accommodation_name)->toBe('The Marble Arch Hotel')
        ->and($booking->customer_user_id)->toBe($user->id);
});

test('card bookings require a 3DS session', function () {
    $user = User::factory()->create();

    $this->actingAs($user)
        ->post('/customer/stays/book/fake-rate-1', bookingPayload([
            'threeDSecureSessionId' => null,
        ]))
        ->assertSessionHasErrors('threeDSecureSessionId');

    expect(HotelBooking::query()->count())->toBe(0);
});

test('declined cards persist failed bookings', function () {
    config(['stays.gateways.fake.card_outcome' => 'declined']);

    $user = User::factory()->create();

    $this->actingAs($user)
        ->post('/customer/stays/book/fake-rate-1', bookingPayload())
        ->assertSessionHasErrors('booking');

    expect(HotelBooking::query()->firstOrFail()->status)
        ->toBe(HotelBooking::STATUS_FAILED);
});

test('providers can book for their client and it appears in both workspaces', function () {
    $account = ProviderAccount::factory()->create();
    $clientUser = User::factory()->create();
    $client = ProviderClient::factory()->create([
        'provider_account_id' => $account->id,
        'user_id' => $clientUser->id,
    ]);

    $this->actingAs($account->owner)
        ->post('/provider/stays/book/fake-rate-1', bookingPayload([
            'providerClientId' => $client->id,
        ]))
        ->assertRedirect();

    $booking = HotelBooking::query()->firstOrFail();

    expect($booking->provider_client_id)->toBe($client->id)
        ->and($booking->customer_user_id)->toBe($clientUser->id);

    $this->actingAs($account->owner)
        ->get('/provider/bookings')
        ->assertOk()
        ->assertInertia(fn (Assert $page) => $page->has('hotelBookings', 1));

    $this->actingAs($clientUser)
        ->get('/customer/bookings')
        ->assertOk()
        ->assertInertia(fn (Assert $page) => $page->has('hotelBookings', 1));
});

test('providers cannot book for another provider’s client', function () {
    $account = ProviderAccount::factory()->create();
    $foreign = ProviderClient::factory()->create();

    $this->actingAs($account->owner)
        ->post('/provider/stays/book/fake-rate-1', bookingPayload([
            'providerClientId' => $foreign->id,
        ]))
        ->assertForbidden();

    expect(HotelBooking::query()->count())->toBe(0);
});

test('cancelling records the gateway refund', function () {
    $user = User::factory()->create();
    $booking = HotelBooking::factory()->create([
        'customer_user_id' => $user->id,
        'booked_by_user_id' => $user->id,
        'duffel_booking_id' => 'fake-bok-1',
    ]);

    $this->actingAs($user)
        ->post("/customer/stays/{$booking->id}/cancel")
        ->assertRedirect();

    $fresh = $booking->fresh();

    expect($fresh->status)->toBe(HotelBooking::STATUS_CANCELLED)
        ->and((float) $fresh->refund_amount)->toBe(240.0);
});

test('hotel webhooks queue a sync job for known bookings', function () {
    Queue::fake();

    HotelBooking::factory()->create(['duffel_booking_id' => 'bok_99']);

    $this->postJson('/webhooks/duffel', [
        'type' => 'booking.updated',
        'data' => ['object' => ['id' => 'bok_99']],
    ])->assertOk()->assertJson(['success' => true]);

    Queue::assertPushed(SyncHotelBookingStatus::class, fn ($job) => $job->duffelBookingId === 'bok_99');
});
