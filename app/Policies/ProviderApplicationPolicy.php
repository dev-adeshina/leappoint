<?php

namespace App\Policies;

use App\Models\ProviderApplication;
use App\Models\User;
use App\Policies\Concerns\InteractsWithProviderAccess;

class ProviderApplicationPolicy
{
    use InteractsWithProviderAccess;

    public function view(User $user, ProviderApplication $application): bool
    {
        return $user->id === $application->applicant_user_id || $user->isAdmin();
    }

    public function review(User $user): bool
    {
        return $user->isAdmin();
    }
}
