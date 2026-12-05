<?php

namespace App\Support;

use App\Models\User;

class WorkspaceUrl
{
    /**
     * The workspace home URL for a signed-in user, by role/membership:
     * admins → /admin, approved providers → /provider, everyone else → /customer.
     */
    public static function for(User $user): string
    {
        if ($user->isAdmin()) {
            return '/admin';
        }

        if ($user->hasApprovedProviderMembership()) {
            return '/provider';
        }

        return '/customer';
    }
}
