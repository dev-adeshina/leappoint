<?php

namespace App\Policies;

use App\Models\ProviderAccount;
use App\Models\User;
use App\Models\WorkflowTemplate;
use App\Policies\Concerns\InteractsWithProviderAccess;

class WorkflowTemplatePolicy
{
    use InteractsWithProviderAccess;

    public function view(User $user, WorkflowTemplate $template): bool
    {
        if ($template->provider_account_id === null) {
            return $user->isAdmin();
        }

        return $this->belongsToProvider($user, $template->providerAccount);
    }

    public function create(User $user, ProviderAccount $account): bool
    {
        return $this->belongsToProvider($user, $account);
    }

    public function update(User $user, WorkflowTemplate $template): bool
    {
        return $template->providerAccount !== null
            && $this->belongsToProvider($user, $template->providerAccount);
    }

    public function delete(User $user, WorkflowTemplate $template): bool
    {
        return $this->ownsProvider($user, $template->providerAccount);
    }
}
