<?php

namespace App\Models;

use Database\Factories\ConversationFactory;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\HasMany;
use Illuminate\Database\Eloquent\Relations\MorphTo;

/**
 * @property int $id
 * @property string $context_type
 * @property int $context_id
 */
class Conversation extends Model
{
    /** @use HasFactory<ConversationFactory> */
    use HasFactory;

    protected $guarded = [];

    /** @return MorphTo<Model, $this> */
    public function context(): MorphTo
    {
        return $this->morphTo();
    }

    /** @return HasMany<Message, $this> */
    public function messages(): HasMany
    {
        return $this->hasMany(Message::class)->orderBy('created_at');
    }

    /** @return HasMany<ConversationParticipant, $this> */
    public function participants(): HasMany
    {
        return $this->hasMany(ConversationParticipant::class);
    }

    /**
     * Messages this user has not read yet (sent by anyone else after their
     * participant last_read_at marker).
     */
    public function unreadCountFor(User $user): int
    {
        $participant = $this->participants()
            ->where('user_id', $user->id)
            ->first();

        if ($participant === null) {
            return 0;
        }

        return $this->messages()
            ->where('sender_user_id', '!=', $user->id)
            ->when($participant->last_read_at !== null, fn ($query) => $query->where('created_at', '>', $participant->last_read_at))
            ->count();
    }
}
