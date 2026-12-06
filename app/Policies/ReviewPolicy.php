<?php

namespace App\Policies;

use App\Models\Review;
use App\Models\User;

class ReviewPolicy
{
    /**
     * Providers (owners or active team members) may respond once to a
     * published or pending review left for their account.
     */
    public function respond(User $user, Review $review): bool
    {
        return $user->belongsToProviderAccount($review->providerAccount)
            && in_array($review->status, [Review::STATUS_PENDING, Review::STATUS_PUBLISHED], true);
    }

    /**
     * Only platform admins may moderate (publish or reject) reviews.
     */
    public function moderate(User $user): bool
    {
        return $user->isAdmin();
    }
}
