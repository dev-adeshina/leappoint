<?php

namespace Database\Factories;

use App\Models\ProviderAccount;
use App\Models\ServiceListing;
use App\Models\ServiceOrder;
use App\Models\User;
use Illuminate\Database\Eloquent\Factories\Factory;

/**
 * @extends Factory<ServiceOrder>
 */
class ServiceOrderFactory extends Factory
{
    /**
     * Define the model's default state.
     *
     * @return array<string, mixed>
     */
    public function definition(): array
    {
        return [
            'order_number' => 'LP-TEST-'.fake()->unique()->numberBetween(1000, 999999),
            'customer_user_id' => User::factory(),
            'provider_account_id' => ProviderAccount::factory(),
            'service_listing_id' => ServiceListing::factory(),
            'quote_id' => null,
            'inquiry_id' => null,
            'status' => 'in_progress',
            'amount' => 850.00,
            'currency' => 'GBP',
        ];
    }
}
