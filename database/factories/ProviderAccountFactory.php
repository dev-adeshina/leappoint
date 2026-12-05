<?php

namespace Database\Factories;

use App\Models\ProviderAccount;
use App\Models\User;
use Illuminate\Database\Eloquent\Factories\Factory;

/**
 * @extends Factory<ProviderAccount>
 */
class ProviderAccountFactory extends Factory
{
    /**
     * Define the model's default state.
     *
     * @return array<string, mixed>
     */
    public function definition(): array
    {
        return [
            'owner_user_id' => User::factory(),
            'provider_type' => fake()->randomElement(['consultant', 'travel_agent', 'tourism_agency']),
            'status' => 'approved',
        ];
    }
}
