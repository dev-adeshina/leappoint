<?php

namespace Database\Factories;

use App\Models\FlightBooking;
use App\Models\ProviderAccount;
use App\Models\User;
use Illuminate\Database\Eloquent\Factories\Factory;

/**
 * @extends Factory<FlightBooking>
 */
class FlightBookingFactory extends Factory
{
    /**
     * Define the model's default state.
     *
     * @return array<string, mixed>
     */
    public function definition(): array
    {
        return [
            'reference' => 'FLT-2026-'.fake()->unique()->numberBetween(1000, 9999),
            'duffel_order_id' => 'ord_'.fake()->unique()->regexify('[A-Za-z0-9]{20}'),
            'duffel_offer_request_id' => 'arf_'.fake()->regexify('[A-Za-z0-9]{20}'),
            'duffel_offer_id' => 'off_'.fake()->regexify('[A-Za-z0-9]{20}'),
            'status' => FlightBooking::STATUS_CONFIRMED,
            'booked_by_user_id' => User::factory(),
            'customer_user_id' => User::factory(),
            'provider_account_id' => null,
            'provider_client_id' => null,
            'origin' => 'LHR',
            'destination' => 'JFK',
            'departure_date' => now()->addDays(30)->toDateString(),
            'return_date' => now()->addDays(37)->toDateString(),
            'passengers_count' => 1,
            'cabin_class' => 'economy',
            'total_amount' => '412.20',
            'total_currency' => 'GBP',
            'search_params' => null,
            'offer_snapshot' => null,
            'passenger_details' => null,
            'expires_at' => null,
            'confirmed_at' => now(),
            'cancelled_at' => null,
            'failure_reason' => null,
        ];
    }

    public function pending(): static
    {
        return $this->state(fn () => [
            'status' => FlightBooking::STATUS_PENDING,
            'duffel_order_id' => null,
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
