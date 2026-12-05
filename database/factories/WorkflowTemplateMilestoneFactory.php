<?php

namespace Database\Factories;

use App\Models\WorkflowTemplate;
use App\Models\WorkflowTemplateMilestone;
use Illuminate\Database\Eloquent\Factories\Factory;

/**
 * @extends Factory<WorkflowTemplateMilestone>
 */
class WorkflowTemplateMilestoneFactory extends Factory
{
    /**
     * Define the model's default state.
     *
     * @return array<string, mixed>
     */
    public function definition(): array
    {
        return [
            'workflow_template_id' => WorkflowTemplate::factory(),
            'name' => fake()->words(3, true),
            'description' => fake()->sentence(),
            'sequence' => 1,
            'is_required' => true,
            'responsible_party' => 'provider',
        ];
    }
}
