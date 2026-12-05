<?php

namespace Database\Factories;

use App\Models\ConsultationType;
use App\Models\ProviderAccount;
use Illuminate\Database\Eloquent\Factories\Factory;

/**
 * @extends Factory<ConsultationType>
 */
class ConsultationTypeFactory extends Factory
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
            'title' => fake()->sentence(4),
            'description' => fake()->paragraph(),
            'is_free' => false,
            'duration_minutes' => 60,
            'price' => 75.00,
            'currency' => 'GBP',
            'format' => 'online',
            'timezone' => 'Europe/London',
            'lead_time_minutes' => 60,
            'buffer_minutes' => 15,
            'booking_window_days' => 30,
            'cancellation_terms' => 'Free rescheduling up to 24 hours before.',
            'preparation_info' => 'Have your passport ready.',
            'auto_confirm' => false,
            'status' => 'active',
        ];
    }
}
