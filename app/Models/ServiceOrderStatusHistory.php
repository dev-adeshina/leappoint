<?php

namespace App\Models;

use Database\Factories\ServiceOrderStatusHistoryFactory;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

/**
 * @property int $id
 * @property int $service_order_id
 * @property string $status
 * @property int|null $changed_by
 * @property string|null $note
 */
class ServiceOrderStatusHistory extends Model
{
    /** @use HasFactory<ServiceOrderStatusHistoryFactory> */
    use HasFactory;

    protected $guarded = [];

    /** @return BelongsTo<ServiceOrder, $this> */
    public function serviceOrder(): BelongsTo
    {
        return $this->belongsTo(ServiceOrder::class);
    }

    /** @return BelongsTo<User, $this> */
    public function changer(): BelongsTo
    {
        return $this->belongsTo(User::class, 'changed_by');
    }
}
