<?php

namespace App\Models;

use Database\Factories\CaseMilestoneFactory;
use Illuminate\Database\Eloquent\Builder;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;
use Illuminate\Database\Eloquent\Relations\MorphMany;
use Illuminate\Support\Carbon;

/**
 * @property int $id
 * @property int $service_order_id
 * @property int|null $workflow_template_milestone_id
 * @property string $name
 * @property string|null $description
 * @property int $sequence
 * @property string $state
 * @property string $responsible_party
 * @property string $visibility
 * @property string|null $customer_action_required
 * @property Carbon|null $due_at
 * @property string|null $due_estimate_label
 */
class CaseMilestone extends Model
{
    /** @use HasFactory<CaseMilestoneFactory> */
    use HasFactory;

    public const STATE_NOT_STARTED = 'not_started';

    public const STATE_IN_PROGRESS = 'in_progress';

    public const STATE_WAITING_FOR_YOU = 'waiting_for_you';

    public const STATE_WAITING_EXTERNAL = 'waiting_external';

    public const STATE_COMPLETED = 'completed';

    public const STATE_SKIPPED = 'skipped';

    public const STATE_BLOCKED = 'blocked';

    public const VISIBILITY_CUSTOMER = 'customer';

    public const VISIBILITY_INTERNAL = 'internal';

    protected $guarded = [];

    protected function casts(): array
    {
        return [
            'due_at' => 'datetime',
        ];
    }

    /**
     * @param  Builder<CaseMilestone>  $query
     * @return Builder<CaseMilestone>
     */
    public function scopeCustomerVisible(Builder $query): Builder
    {
        return $query->where('visibility', self::VISIBILITY_CUSTOMER);
    }

    /** @return MorphMany<Attachment, $this> */
    public function attachments(): MorphMany
    {
        return $this->morphMany(Attachment::class, 'attachable');
    }

    /** @return BelongsTo<ServiceOrder, $this> */
    public function serviceOrder(): BelongsTo
    {
        return $this->belongsTo(ServiceOrder::class);
    }

    /** @return BelongsTo<WorkflowTemplateMilestone, $this> */
    public function templateMilestone(): BelongsTo
    {
        return $this->belongsTo(WorkflowTemplateMilestone::class, 'workflow_template_milestone_id');
    }

    /** @return HasMany<CaseMilestoneHistory, $this> */
    public function history(): HasMany
    {
        return $this->hasMany(CaseMilestoneHistory::class)->latest();
    }
}
