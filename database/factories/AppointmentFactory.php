<?php

namespace Database\Factories;

use App\Models\Appointment;
use App\Models\ConsultationType;
use App\Models\ProviderAccount;
use App\Models\User;
use Illuminate\Database\Eloquent\Factories\Factory;

/**
 * @extends Factory<Appointment>
 */
class AppointmentFactory extends Factory
{
    /**
     * Define the model's default state.
     *
     * @return array<string, mixed>
     */
    public function definition(): array
    {
        $startsAt = fake()->dateTimeBetween('next week', 'next month');

        return [
            'appointment_number' => 'APT-TEST-'.fake()->unique()->numberBetween(1000, 999999),
            'consultation_type_id' => ConsultationType::factory(),
            'provider_account_id' => ProviderAccount::factory(),
            'customer_user_id' => User::factory(),
            'starts_at' => $startsAt,
            'ends_at' => (clone $startsAt)->modify('+60 minutes'),
            'timezone' => 'Europe/London',
            'status' => 'confirmed',
            'meeting_details' => null,
        ];
    }
}
