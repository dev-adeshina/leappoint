<?php

namespace Database\Factories;

use App\Models\ProviderAccount;
use App\Models\ProviderClient;
use Illuminate\Database\Eloquent\Factories\Factory;

/**
 * @extends Factory<ProviderClient>
 */
class ProviderClientFactory extends Factory
{
    /**
     * Define the model's default state.
     *
     * @return array<string, mixed>
     */
    public function definition(): array
    {
        return [
            'provider_account_id' => ProviderAccount::factory(),
            'user_id' => null,
            'name' => fake()->name(),
            'email' => fake()->unique()->safeEmail(),
            'phone' => fake()->phoneNumber(),
            'location' => fake()->city().', '.fake()->country(),
            'notes' => fake()->sentence(),
        ];
    }
}
