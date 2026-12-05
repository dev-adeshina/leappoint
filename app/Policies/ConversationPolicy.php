<?php

namespace App\Policies;

use App\Models\Conversation;
use App\Models\User;
use App\Policies\Concerns\InteractsWithProviderAccess;

class ConversationPolicy
{
    use InteractsWithProviderAccess;

    public function view(User $user, Conversation $conversation): bool
    {
        return $conversation->participants()
            ->where('user_id', $user->id)
            ->exists();
    }

    public function participate(User $user, Conversation $conversation): bool
    {
        return $this->view($user, $conversation);
    }
}
