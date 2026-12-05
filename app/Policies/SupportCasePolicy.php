<?php

namespace App\Policies;

use App\Models\SupportCase;
use App\Models\User;

class SupportCasePolicy
{
    public function view(User $user, SupportCase $supportCase): bool
    {
        return $user->isAdmin() || $user->id === $supportCase->opened_by_user_id;
    }

    public function reply(User $user, SupportCase $supportCase): bool
    {
        return $user->isAdmin();
    }

    public function update(User $user, SupportCase $supportCase): bool
    {
        return $user->isAdmin();
    }
}
