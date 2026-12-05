<?php

namespace App\Policies;

use App\Models\ProviderAccount;
use App\Models\ServiceListing;
use App\Models\User;
use App\Policies\Concerns\InteractsWithProviderAccess;

class ServiceListingPolicy
{
    use InteractsWithProviderAccess;

    public function view(User $user, ServiceListing $listing): bool
    {
        return $listing->status === ServiceListing::STATUS_PUBLISHED
            || $this->belongsToProvider($user, $listing->providerAccount);
    }

    public function create(User $user, ProviderAccount $account): bool
    {
        return $this->belongsToProvider($user, $account);
    }

    public function update(User $user, ServiceListing $listing): bool
    {
        return $this->belongsToProvider($user, $listing->providerAccount);
    }

    public function delete(User $user, ServiceListing $listing): bool
    {
        return $this->ownsProvider($user, $listing->providerAccount);
    }
}
