<?php

namespace Database\Factories;

use App\Models\CaseMilestone;
use App\Models\CaseMilestoneHistory;
use App\Models\User;
use Illuminate\Database\Eloquent\Factories\Factory;

/**
 * @extends Factory<CaseMilestoneHistory>
 */
class CaseMilestoneHistoryFactory extends Factory
{
    /**
     * Define the model's default state.
     *
     * @return array<string, mixed>
     */
    public function definition(): array
    {
        return [
            'case_milestone_id' => CaseMilestone::factory(),
            'old_state' => 'not_started',
            'new_state' => 'in_progress',
            'changed_by' => User::factory(),
            'note' => fake()->sentence(),
        ];
    }
}
