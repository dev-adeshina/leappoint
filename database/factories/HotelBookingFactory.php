<?php

namespace Database\Factories;

use App\Models\HotelBooking;
use App\Models\ProviderAccount;
use App\Models\User;
use Illuminate\Database\Eloquent\Factories\Factory;

/**
 * @extends Factory<HotelBooking>
 */
class HotelBookingFactory extends Factory
{
    /**
     * Define the model's default state.
     *
     * @return array<string, mixed>
     */
    public function definition(): array
    {
        return [
            'reference' => 'HTL-2026-'.fake()->unique()->numberBetween(1000, 9999),
            'duffel_booking_id' => 'bok_'.fake()->unique()->regexify('[A-Za-z0-9]{20}'),
            'duffel_quote_id' => 'que_'.fake()->regexify('[A-Za-z0-9]{20}'),
            'duffel_rate_id' => 'rat_'.fake()->regexify('[A-Za-z0-9]{20}'),
            'duffel_search_result_id' => 'sre_'.fake()->regexify('[A-Za-z0-9]{20}'),
            'duffel_three_d_secure_session_id' => null,
            'card_last_4_digits' => null,
            'card_brand' => null,
            'status' => HotelBooking::STATUS_CONFIRMED,
            'booked_by_user_id' => User::factory(),
            'customer_user_id' => User::factory(),
            'provider_account_id' => null,
            'provider_client_id' => null,
            'accommodation_name' => 'The Marble Arch Hotel',
            'check_in_date' => now()->addDays(30)->toDateString(),
            'check_out_date' => now()->addDays(32)->toDateString(),
            'rooms_count' => 1,
            'guests_count' => 1,
            'total_amount' => '240.00',
            'total_currency' => 'GBP',
            'refund_amount' => null,
            'refund_currency' => null,
            'search_params' => null,
            'accommodation_snapshot' => null,
            'rate_snapshot' => null,
            'guest_details' => null,
            'special_requests' => null,
            'key_collection' => null,
            'expires_at' => null,
            'confirmed_at' => now(),
            'cancelled_at' => null,
            'failure_reason' => null,
        ];
    }

    public function pending(): static
    {
        return $this->state(fn () => [
            'status' => HotelBooking::STATUS_PENDING,
            'duffel_booking_id' => null,
            'confirmed_at' => null,
            'expires_at' => now()->addMinutes(20),
        ]);
    }

    public function providerAssisted(): static
    {
        return $this->state(fn () => [
            'provider_account_id' => ProviderAccount::factory(),
        ]);
    }
}
