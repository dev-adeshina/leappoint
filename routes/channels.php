<?php

use App\Models\Conversation;
use App\Models\User;
use Illuminate\Support\Facades\Broadcast;

Broadcast::channel('App.Models.User.{id}', function (User $user, string $id) {
    return (string) $user->id === $id;
});

Broadcast::channel('conversation.{conversation}', function (User $user, string $conversation) {
    $model = Conversation::query()->find($conversation);

    return $model !== null && $model->participants()
        ->where('user_id', $user->id)
        ->exists();
});
