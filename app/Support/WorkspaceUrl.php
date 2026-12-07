<?php

namespace App\Support;

use App\Models\User;

class WorkspaceUrl
{
    /**
     * The workspace home URL for a signed-in user, by role/membership:
     * admins → /admin, approved providers → /provider, prospective
     * providers (registered through the provider sign-up or with an
     * application awaiting review) → their provider application,
     * everyone else → /customer.
     */
    public static function for(User $user): string
    {
        if ($user->isAdmin()) {
            return '/admin';
        }

        if ($user->hasApprovedProviderMembership()) {
            return '/provider';
        }

        if ($user->hasProviderIntent() || $user->hasPendingProviderApplication()) {
            return self::applicationUrlFor($user);
        }

        return '/customer';
    }

    /**
     * Provider application page for a prospective provider, including
     * the pending marker when an application is already awaiting review.
     */
    public static function applicationUrlFor(User $user): string
    {
        return $user->hasPendingProviderApplication()
            ? '/provider-application?status=pending'
            : '/provider-application';
    }
}
