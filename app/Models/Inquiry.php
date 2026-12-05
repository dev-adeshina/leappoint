<?php

namespace App\Models;

use Database\Factories\InquiryFactory;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;

/**
 * @property int $id
 * @property string $reference
 * @property int $customer_user_id
 * @property int $provider_account_id
 * @property int|null $service_listing_id
 * @property string $subject
 * @property string $message
 * @property string $status
 */
class Inquiry extends Model
{
    /** @use HasFactory<InquiryFactory> */
    use HasFactory;

    public const STATUS_NEW = 'new_inquiry';

    public const STATUS_AWAITING_PROVIDER = 'awaiting_provider';

    public const STATUS_QUOTE_SENT = 'quote_sent';

    public const STATUS_CONVERTED = 'converted_to_order';

    public const STATUS_CANCELLED = 'cancelled';

    protected $guarded = [];

    /** @return BelongsTo<User, $this> */
    public function customer(): BelongsTo
    {
        return $this->belongsTo(User::class, 'customer_user_id');
    }

    /** @return BelongsTo<ProviderAccount, $this> */
    public function providerAccount(): BelongsTo
    {
        return $this->belongsTo(ProviderAccount::class);
    }

    /** @return BelongsTo<ServiceListing, $this> */
    public function serviceListing(): BelongsTo
    {
        return $this->belongsTo(ServiceListing::class);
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
}
