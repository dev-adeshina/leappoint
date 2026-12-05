<?php

namespace Database\Factories;

use App\Models\PayoutRecord;
use App\Models\ProviderAccount;
use Illuminate\Database\Eloquent\Factories\Factory;

/**
 * @extends Factory<PayoutRecord>
 */
class PayoutRecordFactory extends Factory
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
            'amount' => 500.00,
            'currency' => 'GBP',
            'status' => 'pending',
            'gateway' => null,
            'gateway_reference' => null,
            'paid_at' => null,
        ];
    }
}
