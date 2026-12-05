<?php

namespace Database\Factories;

use App\Models\ProviderAccount;
use App\Models\ProviderMember;
use App\Models\User;
use Illuminate\Database\Eloquent\Factories\Factory;

/**
 * @extends Factory<ProviderMember>
 */
class ProviderMemberFactory extends Factory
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
            'user_id' => User::factory(),
            'role' => 'advisor',
            'status' => 'active',
        ];
    }
}
