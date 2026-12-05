<?php

namespace Database\Factories;

use App\Models\CaseMilestone;
use App\Models\ServiceOrder;
use Illuminate\Database\Eloquent\Factories\Factory;

/**
 * @extends Factory<CaseMilestone>
 */
class CaseMilestoneFactory extends Factory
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
            'workflow_template_milestone_id' => null,
            'name' => fake()->words(3, true),
            'description' => fake()->sentence(),
            'sequence' => 1,
            'state' => 'in_progress',
            'responsible_party' => 'provider',
            'visibility' => 'customer',
        ];
    }
}
