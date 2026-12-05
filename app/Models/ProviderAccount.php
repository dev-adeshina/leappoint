<?php

namespace App\Models;

use Database\Factories\ProviderAccountFactory;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;
use Illuminate\Database\Eloquent\Relations\HasOne;

/**
 * @property int $id
 * @property int $owner_user_id
 * @property string $provider_type
 * @property string $status
 */
class ProviderAccount extends Model
{
    /** @use HasFactory<ProviderAccountFactory> */
    use HasFactory;

    public const STATUS_PENDING_REVIEW = 'pending_review';

    public const STATUS_APPROVED = 'approved';

    public const STATUS_REJECTED = 'rejected';

    public const STATUS_SUSPENDED = 'suspended';

    protected $guarded = [];

    /** @return BelongsTo<User, $this> */
    public function owner(): BelongsTo
    {
        return $this->belongsTo(User::class, 'owner_user_id');
    }

    /** @return HasOne<ProviderApplication, $this> */
    public function application(): HasOne
    {
        return $this->hasOne(ProviderApplication::class);
    }

    /** @return HasOne<ProviderProfile, $this> */
    public function profile(): HasOne
    {
        return $this->hasOne(ProviderProfile::class);
    }

    /** @return HasMany<ProviderMember, $this> */
    public function members(): HasMany
    {
        return $this->hasMany(ProviderMember::class);
    }

    /** @return HasMany<ServiceListing, $this> */
    public function listings(): HasMany
    {
        return $this->hasMany(ServiceListing::class);
    }

    /** @return HasMany<Inquiry, $this> */
    public function inquiries(): HasMany
    {
        return $this->hasMany(Inquiry::class);
    }

    /** @return HasMany<Quote, $this> */
    public function quotes(): HasMany
    {
        return $this->hasMany(Quote::class);
    }

    /** @return HasMany<ServiceOrder, $this> */
    public function orders(): HasMany
    {
        return $this->hasMany(ServiceOrder::class);
    }

    /** @return HasMany<WorkflowTemplate, $this> */
    public function workflowTemplates(): HasMany
    {
        return $this->hasMany(WorkflowTemplate::class);
    }

    /** @return HasMany<ConsultationType, $this> */
    public function consultationTypes(): HasMany
    {
        return $this->hasMany(ConsultationType::class);
    }
}
