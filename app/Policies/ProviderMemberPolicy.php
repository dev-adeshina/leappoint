<?php

namespace App\Policies;

use App\Models\ProviderAccount;
use App\Models\ProviderMember;
use App\Models\User;
use App\Policies\Concerns\InteractsWithProviderAccess;

class ProviderMemberPolicy
{
    use InteractsWithProviderAccess;

    public function view(User $user, ProviderMember $member): bool
    {
        return $this->belongsToProvider($user, $member->providerAccount);
    }

    public function create(User $user, ProviderAccount $account): bool
    {
        return $this->ownsProvider($user, $account);
    }

    public function update(User $user, ProviderMember $member): bool
    {
        return $this->ownsProvider($user, $member->providerAccount);
    }

    public function delete(User $user, ProviderMember $member): bool
    {
        return $this->ownsProvider($user, $member->providerAccount);
    }
}
