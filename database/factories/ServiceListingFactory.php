<?php

namespace Database\Factories;

use App\Models\ProviderAccount;
use App\Models\ServiceCategory;
use App\Models\ServiceListing;
use Illuminate\Database\Eloquent\Factories\Factory;

/**
 * @extends Factory<ServiceListing>
 */
class ServiceListingFactory extends Factory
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
            'service_category_id' => ServiceCategory::factory(),
            'name' => fake()->sentence(4),
            'short_description' => fake()->sentence(10),
            'description' => fake()->paragraph(),
            'deliverables' => ['Application review'],
            'prerequisites' => ['Valid passport'],
            'destinations' => ['United Kingdom'],
            'languages' => ['English'],
            'pricing_method' => 'fixed',
            'price' => 295.00,
            'currency' => 'GBP',
            'estimated_duration' => '2-4 weeks (estimate)',
            'terms' => 'Terms shown before payment.',
            'status' => 'published',
        ];
    }
}
