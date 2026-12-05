<?php

namespace App\Support;

use App\Models\ProviderAccount;
use App\Models\User;

class ProviderAccountResolver
{
    /**
     * Approved provider account ids the user owns or actively belongs to.
     * Admins resolve to every approved account (oversight preview).
     *
     * @return array<int, int>
     */
    public static function approvedAccountIdsFor(User $user): array
    {
        if ($user->isAdmin()) {
            return ProviderAccount::query()
                ->where('status', ProviderAccount::STATUS_APPROVED)
                ->pluck('id')
                ->all();
        }

        $owned = $user->ownedProviderAccounts()
            ->where('status', ProviderAccount::STATUS_APPROVED)
            ->pluck('id');

        $memberOf = $user->providerMemberships()
            ->where('status', 'active')
            ->whereHas('providerAccount', fn ($query) => $query->where('status', ProviderAccount::STATUS_APPROVED))
            ->pluck('provider_account_id');

        return $owned->merge($memberOf)->unique()->values()->all();
    }
}
