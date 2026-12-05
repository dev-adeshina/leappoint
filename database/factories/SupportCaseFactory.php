<?php

namespace Database\Factories;

use App\Models\SupportCase;
use App\Models\User;
use Illuminate\Database\Eloquent\Factories\Factory;

/**
 * @extends Factory<SupportCase>
 */
class SupportCaseFactory extends Factory
{
    /**
     * Define the model's default state.
     *
     * @return array<string, mixed>
     */
    public function definition(): array
    {
        return [
            'reference' => 'SUP-TEST-'.fake()->unique()->numberBetween(1000, 999999),
            'opened_by_user_id' => User::factory(),
            'subject' => fake()->sentence(6),
            'description' => fake()->paragraph(),
            'related_type' => null,
            'related_id' => null,
            'status' => 'open',
            'assigned_to_user_id' => null,
        ];
    }
}
