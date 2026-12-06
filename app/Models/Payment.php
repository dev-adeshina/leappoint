<?php

namespace App\Models;

use Database\Factories\PaymentFactory;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;
use Illuminate\Database\Eloquent\Relations\HasOne;
use Illuminate\Database\Eloquent\Relations\MorphTo;
use Illuminate\Support\Carbon;

/**
 * @property int $id
 * @property string $reference
 * @property string $gateway
 * @property string|null $gateway_reference
 * @property string|null $gateway_transaction_id
 * @property int $user_id
 * @property string $payable_type
 * @property int $payable_id
 * @property string $amount
 * @property string $currency
 * @property string $status
 * @property string|null $authorization_url
 * @property Carbon|null $paid_at
 * @property array<string, mixed>|null $metadata
 */
class Payment extends Model
{
    /** @use HasFactory<PaymentFactory> */
    use HasFactory;

    public const STATUS_PENDING = 'pending';

    public const STATUS_PAID = 'paid';

    public const STATUS_FAILED = 'failed';

    public const STATUS_REFUNDED = 'refunded';

    protected $guarded = [];

    protected function casts(): array
    {
        return [
            'amount' => 'decimal:2',
            'paid_at' => 'datetime',
            'metadata' => 'array',
        ];
    }

    /** @return BelongsTo<User, $this> */
    public function user(): BelongsTo
    {
        return $this->belongsTo(User::class);
    }

    /** @return MorphTo<Model, $this> */
    public function payable(): MorphTo
    {
        return $this->morphTo();
    }

    /** @return HasMany<Refund, $this> */
    public function refunds(): HasMany
    {
        return $this->hasMany(Refund::class);
    }

    /** @return HasOne<CommissionRecord, $this> */
    public function commissionRecord(): HasOne
    {
        return $this->hasOne(CommissionRecord::class);
    }

    /**
     * Where the payer should land after checkout or verification.
     */
    public function payableUrl(): string
    {
        return match (true) {
            $this->payable instanceof ServiceOrder => '/customer/orders/'.$this->payable->id,
            $this->payable instanceof Appointment => '/customer/appointments',
            default => '/customer',
        };
    }
}
