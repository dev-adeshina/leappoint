<?php

namespace App\Policies;

use App\Models\Inquiry;
use App\Models\User;
use App\Policies\Concerns\InteractsWithProviderAccess;

class InquiryPolicy
{
    use InteractsWithProviderAccess;

    public function view(User $user, Inquiry $inquiry): bool
    {
        return $user->id === $inquiry->customer_user_id
            || $this->belongsToProvider($user, $inquiry->providerAccount);
    }

    public function create(User $user): bool
    {
        return true;
    }

    public function update(User $user, Inquiry $inquiry): bool
    {
        return $this->belongsToProvider($user, $inquiry->providerAccount);
    }
}
