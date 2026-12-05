<?php

namespace App\Models;

use Database\Factories\CaseMilestoneHistoryFactory;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

/**
 * @property int $id
 * @property int $case_milestone_id
 * @property string|null $old_state
 * @property string $new_state
 * @property int|null $changed_by
 * @property string|null $note
 */
class CaseMilestoneHistory extends Model
{
    /** @use HasFactory<CaseMilestoneHistoryFactory> */
    use HasFactory;

    protected $guarded = [];

    /** @return BelongsTo<CaseMilestone, $this> */
    public function caseMilestone(): BelongsTo
    {
        return $this->belongsTo(CaseMilestone::class);
    }

    /** @return BelongsTo<User, $this> */
    public function changer(): BelongsTo
    {
        return $this->belongsTo(User::class, 'changed_by');
    }
}
