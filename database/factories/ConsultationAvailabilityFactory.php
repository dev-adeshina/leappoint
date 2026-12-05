<?php

namespace Database\Factories;

use App\Models\ConsultationAvailability;
use App\Models\ConsultationType;
use Illuminate\Database\Eloquent\Factories\Factory;

/**
 * @extends Factory<ConsultationAvailability>
 */
class ConsultationAvailabilityFactory extends Factory
{
    /**
     * Define the model's default state.
     *
     * @return array<string, mixed>
     */
    public function definition(): array
    {
        return [
            'consultation_type_id' => ConsultationType::factory(),
            'day_of_week' => 2,
            'specific_date' => null,
            'start_time' => '09:00:00',
            'end_time' => '17:00:00',
            'timezone' => 'Europe/London',
            'is_active' => true,
        ];
    }
}
