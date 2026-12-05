<?php

namespace Database\Factories;

use App\Models\CommissionRecord;
use App\Models\Payment;
use App\Models\ProviderAccount;
use Illuminate\Database\Eloquent\Factories\Factory;

/**
 * @extends Factory<CommissionRecord>
 */
class CommissionRecordFactory extends Factory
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
            'service_order_id' => null,
            'provider_account_id' => ProviderAccount::factory(),
            'rate' => 0.1000,
            'amount' => 85.00,
            'currency' => 'GBP',
            'status' => 'recorded',
        ];
    }
}
