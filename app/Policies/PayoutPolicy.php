<?php

namespace App\Policies;

use App\Models\PayoutRecord;
use App\Models\User;

class PayoutPolicy
{
    public function create(User $user): bool
    {
        return $user->isAdmin();
    }

    public function update(User $user, PayoutRecord $payout): bool
    {
        return $user->isAdmin();
    }
}
