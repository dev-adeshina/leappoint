<?php

namespace Database\Factories;

use App\Models\Payment;
use App\Models\Refund;
use Illuminate\Database\Eloquent\Factories\Factory;

/**
 * @extends Factory<Refund>
 */
class RefundFactory extends Factory
{
    /**
     * Define the model's default state.
     *
     * @return array<string, mixed>
     */
    public function definition(): array
    {
        return [
            'payment_id' => Payment::factory(),
            'gateway_refund_reference' => 'REF-'.fake()->unique()->numberBetween(1000, 999999),
            'amount' => 100.00,
            'currency' => 'GBP',
            'status' => 'completed',
            'reason' => null,
        ];
    }
}
