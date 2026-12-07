<?php

namespace App\Actions\Fortify;

use App\Concerns\PasswordValidationRules;
use App\Concerns\ProfileValidationRules;
use App\Models\User;
use Illuminate\Support\Facades\Validator;
use Illuminate\Validation\Rule;
use Laravel\Fortify\Contracts\CreatesNewUsers;

class CreateNewUser implements CreatesNewUsers
{
    use PasswordValidationRules, ProfileValidationRules;

    /**
     * Validate and create a newly registered user.
     *
     * @param  array<string, string>  $input
     */
    public function create(array $input): User
    {
        $validated = Validator::make($input, [
            ...$this->profileRules(),
            'password' => $this->passwordRules(),
            // Recorded when registering through the provider sign-up so
            // post-registration, email-verification and login routing can
            // send prospective providers to their application instead of
            // the customer workspace.
            'account_intent' => [
                'nullable',
                Rule::in([User::INTENT_CUSTOMER, User::INTENT_PROVIDER]),
            ],
        ])->validate();

        return User::create([
            'name' => $validated['name'],
            'email' => $validated['email'],
            'password' => $validated['password'],
            'account_intent' => $validated['account_intent'] ?? null,
        ]);
    }
}
