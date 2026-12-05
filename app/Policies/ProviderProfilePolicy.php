<?php

namespace App\Policies;

use App\Models\ProviderProfile;
use App\Models\User;
use App\Policies\Concerns\InteractsWithProviderAccess;

class ProviderProfilePolicy
{
    use InteractsWithProviderAccess;

    public function view(User $user, ProviderProfile $providerProfile): bool
    {
        return $providerProfile->is_public
            || $this->belongsToProvider($user, $providerProfile->providerAccount);
    }

    public function update(User $user, ProviderProfile $providerProfile): bool
    {
        return $this->belongsToProvider($user, $providerProfile->providerAccount);
    }
}
