<?php

namespace App\Policies;

use App\Models\ProviderAccount;
use App\Models\User;
use App\Policies\Concerns\InteractsWithProviderAccess;

class ProviderAccountPolicy
{
    use InteractsWithProviderAccess;

    public function view(User $user, ProviderAccount $providerAccount): bool
    {
        return $this->belongsToProvider($user, $providerAccount);
    }

    public function update(User $user, ProviderAccount $providerAccount): bool
    {
        return $this->belongsToProvider($user, $providerAccount);
    }

    public function delete(User $user, ProviderAccount $providerAccount): bool
    {
        return $this->ownsProvider($user, $providerAccount);
    }
}
