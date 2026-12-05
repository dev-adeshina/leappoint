<?php

namespace Database\Factories;

use App\Models\Payment;
use App\Models\ServiceOrder;
use Illuminate\Database\Eloquent\Factories\Factory;

/**
 * @extends Factory<Payment>
 */
class PaymentFactory extends Factory
{
    /**
     * Define the model's default state.
     *
     * @return array<string, mixed>
     */
    public function definition(): array
    {
        $order = ServiceOrder::factory()->create();

        return [
            'reference' => 'PAY-TEST-'.fake()->unique()->numberBetween(1000, 999999),
            'gateway' => 'fake',
            'gateway_reference' => 'fake_'.fake()->unique()->numberBetween(1000, 999999),
            'gateway_transaction_id' => null,
            'user_id' => $order->customer_user_id,
            'payable_type' => ServiceOrder::class,
            'payable_id' => $order->id,
            'amount' => 850.00,
            'currency' => 'GBP',
            'status' => 'pending',
            'authorization_url' => null,
            'paid_at' => null,
            'metadata' => null,
        ];
    }
}
