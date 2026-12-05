<?php

namespace App\Models;

use Database\Factories\CaseNoteFactory;
use Illuminate\Database\Eloquent\Builder;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

/**
 * @property int $id
 * @property int $service_order_id
 * @property int $author_user_id
 * @property string $body
 * @property string $visibility
 */
class CaseNote extends Model
{
    /** @use HasFactory<CaseNoteFactory> */
    use HasFactory;

    public const VISIBILITY_CUSTOMER = 'customer';

    public const VISIBILITY_INTERNAL = 'internal';

    protected $guarded = [];

    /**
     * @param  Builder<CaseNote>  $query
     * @return Builder<CaseNote>
     */
    public function scopeCustomerVisible(Builder $query): Builder
    {
        return $query->where('visibility', self::VISIBILITY_CUSTOMER);
    }

    /**
     * @param  Builder<CaseNote>  $query
     * @return Builder<CaseNote>
     */
    public function scopeInternal(Builder $query): Builder
    {
        return $query->where('visibility', self::VISIBILITY_INTERNAL);
    }

    /** @return BelongsTo<ServiceOrder, $this> */
    public function serviceOrder(): BelongsTo
    {
        return $this->belongsTo(ServiceOrder::class);
    }

    /** @return BelongsTo<User, $this> */
    public function author(): BelongsTo
    {
        return $this->belongsTo(User::class, 'author_user_id');
    }
}
