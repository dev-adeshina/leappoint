<?php

namespace App\Policies\Concerns;

use App\Models\ProviderAccount;
use App\Models\User;

trait InteractsWithProviderAccess
{
    protected function belongsToProvider(User $user, ProviderAccount $account): bool
    {
        return $user->belongsToProviderAccount($account);
    }

    protected function ownsProvider(User $user, ProviderAccount $account): bool
    {
        return $user->ownsProviderAccount($account);
    }
}
