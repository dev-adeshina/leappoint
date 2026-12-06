<?php

namespace Database\Factories;

use App\Models\ProviderAccount;
use App\Models\Review;
use App\Models\ServiceOrder;
use App\Models\User;
use Illuminate\Database\Eloquent\Factories\Factory;

/**
 * @extends Factory<Review>
 */
class ReviewFactory extends Factory
{
    /**
     * Define the model's default state.
     *
     * @return array<string, mixed>
     */
    public function definition(): array
    {
        return [
            'user_id' => User::factory(),
            'provider_account_id' => ProviderAccount::factory(),
            'reviewable_type' => ServiceOrder::class,
            'reviewable_id' => ServiceOrder::factory(),
            'rating' => fake()->numberBetween(1, 5),
            'content' => fake()->paragraph(),
            'status' => Review::STATUS_PENDING,
            'provider_response' => null,
            'responded_at' => null,
        ];
    }

    public function published(): static
    {
        return $this->state(fn () => ['status' => Review::STATUS_PUBLISHED]);
    }

    public function rejected(): static
    {
        return $this->state(fn () => ['status' => Review::STATUS_REJECTED]);
    }

    public function withResponse(): static
    {
        return $this->state(fn () => [
            'provider_response' => fake()->sentence(12),
            'responded_at' => now(),
        ]);
    }
}
