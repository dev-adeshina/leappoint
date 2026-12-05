<?php

namespace App\Policies;

use App\Models\Inquiry;
use App\Models\Quote;
use App\Models\User;
use App\Policies\Concerns\InteractsWithProviderAccess;

class QuotePolicy
{
    use InteractsWithProviderAccess;

    public function view(User $user, Quote $quote): bool
    {
        return $user->id === $quote->customer_user_id
            || $this->belongsToProvider($user, $quote->providerAccount);
    }

    public function create(User $user, Inquiry $inquiry): bool
    {
        return $this->belongsToProvider($user, $inquiry->providerAccount);
    }

    public function accept(User $user, Quote $quote): bool
    {
        return $user->id === $quote->customer_user_id && $quote->status === Quote::STATUS_SENT;
    }
}
