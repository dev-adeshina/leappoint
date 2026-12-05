<?php

namespace App\Models;

use Database\Factories\WorkflowTemplateMilestoneFactory;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;

/**
 * @property int $id
 * @property int $workflow_template_id
 * @property string $name
 * @property int $sequence
 * @property bool $is_required
 * @property string $responsible_party
 */
class WorkflowTemplateMilestone extends Model
{
    /** @use HasFactory<WorkflowTemplateMilestoneFactory> */
    use HasFactory;

    protected $guarded = [];

    protected function casts(): array
    {
        return [
            'is_required' => 'boolean',
        ];
    }

    /** @return BelongsTo<WorkflowTemplate, $this> */
    public function workflowTemplate(): BelongsTo
    {
        return $this->belongsTo(WorkflowTemplate::class);
    }

    /** @return HasMany<CaseMilestone, $this> */
    public function caseMilestones(): HasMany
    {
        return $this->hasMany(CaseMilestone::class);
    }
}
