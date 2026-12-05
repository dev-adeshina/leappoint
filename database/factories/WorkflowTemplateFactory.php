<?php

namespace Database\Factories;

use App\Models\ProviderAccount;
use App\Models\ServiceCategory;
use App\Models\WorkflowTemplate;
use Illuminate\Database\Eloquent\Factories\Factory;

/**
 * @extends Factory<WorkflowTemplate>
 */
class WorkflowTemplateFactory extends Factory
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
            'name' => fake()->sentence(3),
            'status' => 'active',
        ];
    }
}
