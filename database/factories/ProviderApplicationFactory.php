<?php

namespace Database\Factories;

use App\Models\ProviderApplication;
use App\Models\User;
use Illuminate\Database\Eloquent\Factories\Factory;

/**
 * @extends Factory<ProviderApplication>
 */
class ProviderApplicationFactory extends Factory
{
    /**
     * Define the model's default state.
     *
     * @return array<string, mixed>
     */
    public function definition(): array
    {
        return [
            'applicant_user_id' => User::factory(),
            'provider_account_id' => null,
            'business_name' => fake()->company(),
            'provider_type' => fake()->randomElement(['consultant', 'travel_agent', 'tourism_agency']),
            'contact_name' => fake()->name(),
            'email' => fake()->unique()->safeEmail(),
            'phone' => fake()->phoneNumber(),
            'location' => fake()->city().', '.fake()->country(),
            'destinations' => ['United Kingdom'],
            'languages' => ['English'],
            'hours' => 'Mon-Fri, 9:00-17:30',
            'services_summary' => fake()->sentence(12),
            'details' => fake()->sentence(),
            'status' => 'pending',
        ];
    }
}
