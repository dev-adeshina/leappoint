<?php

namespace App\Models;

use Database\Factories\ServiceListingFactory;
use Illuminate\Database\Eloquent\Builder;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;

/**
 * @property int $id
 * @property int $provider_account_id
 * @property int $service_category_id
 * @property string $name
 * @property string $short_description
 * @property array<int, string>|null $deliverables
 * @property array<int, string>|null $prerequisites
 * @property array<int, string>|null $destinations
 * @property array<int, string>|null $languages
 * @property string $pricing_method
 * @property string|null $price
 * @property string|null $currency
 * @property string $status
 */
class ServiceListing extends Model
{
    /** @use HasFactory<ServiceListingFactory> */
    use HasFactory;

    public const PRICING_FIXED = 'fixed';

    public const PRICING_QUOTE = 'quote';

    public const PRICING_BOTH = 'both';

    public const STATUS_DRAFT = 'draft';

    public const STATUS_PUBLISHED = 'published';

    public const STATUS_SUSPENDED = 'suspended';

    protected $guarded = [];

    protected function casts(): array
    {
        return [
            'deliverables' => 'array',
            'prerequisites' => 'array',
            'destinations' => 'array',
            'languages' => 'array',
            'price' => 'decimal:2',
        ];
    }

    /**
     * @param  Builder<ServiceListing>  $query
     * @return Builder<ServiceListing>
     */
    public function scopePublished(Builder $query): Builder
    {
        return $query->where('status', self::STATUS_PUBLISHED);
    }

    /** @return BelongsTo<ProviderAccount, $this> */
    public function providerAccount(): BelongsTo
    {
        return $this->belongsTo(ProviderAccount::class);
    }

    /** @return BelongsTo<ServiceCategory, $this> */
    public function category(): BelongsTo
    {
        return $this->belongsTo(ServiceCategory::class, 'service_category_id');
    }

    /** @return HasMany<Inquiry, $this> */
    public function inquiries(): HasMany
    {
        return $this->hasMany(Inquiry::class);
    }

    /** @return HasMany<ServiceOrder, $this> */
    public function orders(): HasMany
    {
        return $this->hasMany(ServiceOrder::class);
    }
}
