<?php

namespace App\Models;

use Database\Factories\CommissionRecordFactory;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

/**
 * @property int $id
 * @property int $payment_id
 * @property int|null $service_order_id
 * @property int|null $provider_account_id
 * @property string $rate
 * @property string $amount
 * @property string $currency
 * @property string $status
 */
class CommissionRecord extends Model
{
    /** @use HasFactory<CommissionRecordFactory> */
    use HasFactory;

    public const STATUS_RECORDED = 'recorded';

    public const STATUS_REVERSED = 'reversed';

    protected $guarded = [];

    protected function casts(): array
    {
        return [
            'rate' => 'decimal:4',
            'amount' => 'decimal:2',
        ];
    }

    /** @return BelongsTo<Payment, $this> */
    public function payment(): BelongsTo
    {
        return $this->belongsTo(Payment::class);
    }

    /** @return BelongsTo<ServiceOrder, $this> */
    public function serviceOrder(): BelongsTo
    {
        return $this->belongsTo(ServiceOrder::class);
    }

    /** @return BelongsTo<ProviderAccount, $this> */
    public function providerAccount(): BelongsTo
    {
        return $this->belongsTo(ProviderAccount::class);
    }
}
