<?php

namespace App\Policies;

use App\Models\Attachment;
use App\Models\CaseMilestone;
use App\Models\Message;
use App\Models\User;
use App\Policies\Concerns\InteractsWithProviderAccess;
use Illuminate\Database\Eloquent\Model;

class AttachmentPolicy
{
    use InteractsWithProviderAccess;

    public function view(User $user, Attachment $attachment): bool
    {
        if ($user->isAdmin()) {
            return true;
        }

        $attachable = $attachment->attachable;

        if ($attachable instanceof Message) {
            return $attachable->conversation !== null
                && $attachable->conversation->participants()
                    ->where('user_id', $user->id)
                    ->exists();
        }

        if ($attachable instanceof CaseMilestone) {
            $order = $attachable->serviceOrder;

            if ($order === null) {
                return false;
            }

            return $user->id === $order->customer_user_id
                || $this->belongsToProvider($user, $order->providerAccount);
        }

        return false;
    }

    /**
     * Whether the user may attach a file to this record (message or
     * milestone context is authorised by the owning controllers first).
     */
    public function createFor(User $user, Model $attachable): bool
    {
        if ($attachable instanceof Message) {
            return $attachable->conversation !== null
                && $attachable->conversation->participants()
                    ->where('user_id', $user->id)
                    ->exists();
        }

        if ($attachable instanceof CaseMilestone) {
            $order = $attachable->serviceOrder;

            return $order !== null
                && $this->belongsToProvider($user, $order->providerAccount);
        }

        return false;
    }
}
