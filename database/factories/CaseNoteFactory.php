<?php

namespace Database\Factories;

use App\Models\CaseNote;
use App\Models\ServiceOrder;
use App\Models\User;
use Illuminate\Database\Eloquent\Factories\Factory;

/**
 * @extends Factory<CaseNote>
 */
class CaseNoteFactory extends Factory
{
    /**
     * Define the model's default state.
     *
     * @return array<string, mixed>
     */
    public function definition(): array
    {
        return [
            'service_order_id' => ServiceOrder::factory(),
            'author_user_id' => User::factory(),
            'body' => fake()->sentence(12),
            'visibility' => 'internal',
        ];
    }
}
