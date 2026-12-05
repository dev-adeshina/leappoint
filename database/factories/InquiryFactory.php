<?php

namespace Database\Factories;

use App\Models\Inquiry;
use App\Models\ProviderAccount;
use App\Models\ServiceListing;
use App\Models\User;
use Illuminate\Database\Eloquent\Factories\Factory;

/**
 * @extends Factory<Inquiry>
 */
class InquiryFactory extends Factory
{
    /**
     * Define the model's default state.
     *
     * @return array<string, mixed>
     */
    public function definition(): array
    {
        return [
            'reference' => 'INQ-TEST-'.fake()->unique()->numberBetween(1000, 999999),
            'customer_user_id' => User::factory(),
            'provider_account_id' => ProviderAccount::factory(),
            'service_listing_id' => ServiceListing::factory(),
            'subject' => fake()->sentence(6),
            'message' => fake()->paragraph(),
            'status' => 'new_inquiry',
        ];
    }
}
