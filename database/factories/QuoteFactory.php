<?php

namespace Database\Factories;

use App\Models\Inquiry;
use App\Models\ProviderAccount;
use App\Models\Quote;
use App\Models\User;
use Illuminate\Database\Eloquent\Factories\Factory;

/**
 * @extends Factory<Quote>
 */
class QuoteFactory extends Factory
{
    /**
     * Define the model's default state.
     *
     * @return array<string, mixed>
     */
    public function definition(): array
    {
        return [
            'inquiry_id' => Inquiry::factory(),
            'provider_account_id' => ProviderAccount::factory(),
            'customer_user_id' => User::factory(),
            'amount' => 450.00,
            'currency' => 'GBP',
            'terms' => fake()->sentence(12),
            'status' => 'sent',
        ];
    }
}
