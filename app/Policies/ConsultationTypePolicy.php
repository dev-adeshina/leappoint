<?php

namespace App\Policies;

use App\Models\ConsultationType;
use App\Models\ProviderAccount;
use App\Models\User;
use App\Policies\Concerns\InteractsWithProviderAccess;

class ConsultationTypePolicy
{
    use InteractsWithProviderAccess;

    public function view(User $user, ConsultationType $consultationType): bool
    {
        return $consultationType->status === 'active'
            || $this->belongsToProvider($user, $consultationType->providerAccount);
    }

    public function create(User $user, ProviderAccount $account): bool
    {
        return $this->belongsToProvider($user, $account);
    }

    public function update(User $user, ConsultationType $consultationType): bool
    {
        return $this->belongsToProvider($user, $consultationType->providerAccount);
    }

    public function delete(User $user, ConsultationType $consultationType): bool
    {
        return $this->ownsProvider($user, $consultationType->providerAccount);
    }
}
