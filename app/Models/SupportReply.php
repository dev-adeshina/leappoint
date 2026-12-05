<?php

namespace App\Models;

use Database\Factories\SupportReplyFactory;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

/**
 * @property int $id
 * @property int $support_case_id
 * @property int $author_user_id
 * @property string $body
 */
class SupportReply extends Model
{
    /** @use HasFactory<SupportReplyFactory> */
    use HasFactory;

    protected $guarded = [];

    /** @return BelongsTo<SupportCase, $this> */
    public function supportCase(): BelongsTo
    {
        return $this->belongsTo(SupportCase::class);
    }

    /** @return BelongsTo<User, $this> */
    public function author(): BelongsTo
    {
        return $this->belongsTo(User::class, 'author_user_id');
    }
}
