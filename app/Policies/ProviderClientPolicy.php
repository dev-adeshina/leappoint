<?php

namespace App\Policies;

use App\Models\ProviderAccount;
use App\Models\ProviderClient;
use App\Models\User;
use App\Policies\Concerns\InteractsWithProviderAccess;

class ProviderClientPolicy
{
    use InteractsWithProviderAccess;

    public function view(User $user, ProviderClient $client): bool
    {
        return $this->belongsToProvider($user, $client->providerAccount);
    }

    public function create(User $user, ProviderAccount $account): bool
    {
        return $this->belongsToProvider($user, $account);
    }

    public function update(User $user, ProviderClient $client): bool
    {
        return $this->belongsToProvider($user, $client->providerAccount);
    }
}
