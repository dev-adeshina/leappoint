<?php

namespace App\Support;

use App\Models\AuditEvent;
use App\Models\User;
use Illuminate\Database\Eloquent\Model;

class AuditLogger
{
    /**
     * Record an important action in the audit log.
     *
     * @param  array<string, mixed>  $metadata
     */
    public static function log(?User $actor, string $action, Model|string|null $subject = null, array $metadata = []): AuditEvent
    {
        return AuditEvent::query()->create([
            'actor_user_id' => $actor?->id,
            'action' => $action,
            'subject_type' => $subject instanceof Model ? $subject->getMorphClass() : $subject,
            'subject_id' => $subject instanceof Model ? $subject->getKey() : null,
            'metadata' => $metadata === [] ? null : $metadata,
        ]);
    }
}
