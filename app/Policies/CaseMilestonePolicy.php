<?php

namespace App\Policies;

use App\Models\CaseMilestone;
use App\Models\User;
use App\Policies\Concerns\InteractsWithProviderAccess;

class CaseMilestonePolicy
{
    use InteractsWithProviderAccess;

    public function view(User $user, CaseMilestone $milestone): bool
    {
        if ($this->belongsToProvider($user, $milestone->serviceOrder->providerAccount)) {
            return true;
        }

        // Customers only ever see customer-visible milestones;
        // internal milestones/notes are filtered at the query level too.
        return $user->id === $milestone->serviceOrder->customer_user_id
            && $milestone->visibility === CaseMilestone::VISIBILITY_CUSTOMER;
    }

    public function update(User $user, CaseMilestone $milestone): bool
    {
        return $this->belongsToProvider($user, $milestone->serviceOrder->providerAccount);
    }
}
