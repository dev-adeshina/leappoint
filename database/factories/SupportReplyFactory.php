<?php

namespace Database\Factories;

use App\Models\SupportCase;
use App\Models\SupportReply;
use App\Models\User;
use Illuminate\Database\Eloquent\Factories\Factory;

/**
 * @extends Factory<SupportReply>
 */
class SupportReplyFactory extends Factory
{
    /**
     * Define the model's default state.
     *
     * @return array<string, mixed>
     */
    public function definition(): array
    {
        return [
            'support_case_id' => SupportCase::factory(),
            'author_user_id' => User::factory(),
            'body' => fake()->paragraph(),
        ];
    }
}
