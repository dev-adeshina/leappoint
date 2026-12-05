<?php

namespace Database\Factories;

use App\Models\ProviderAccount;
use App\Models\ProviderProfile;
use Illuminate\Database\Eloquent\Factories\Factory;

/**
 * @extends Factory<ProviderProfile>
 */
class ProviderProfileFactory extends Factory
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
            'name' => fake()->company(),
            'description' => fake()->paragraph(),
            'location' => fake()->city().', '.fake()->country(),
            'operating_hours' => 'Mon-Fri, 9:00-17:30',
            'destinations' => ['United Kingdom'],
            'languages' => ['English'],
            'is_public' => true,
        ];
    }
}
