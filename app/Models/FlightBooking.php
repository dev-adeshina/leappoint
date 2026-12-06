<?php

namespace App\Models;

use Database\Factories\FlightBookingFactory;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Support\Carbon;

/**
 * A flight booking made through Duffel — either directly by a customer
 * or by a provider for one of their clients.
 *
 * @property int $id
 * @property string $reference
 * @property string|null $duffel_order_id
 * @property string|null $duffel_booking_reference
 * @property string|null $duffel_three_d_secure_session_id
 * @property string|null $card_last_4_digits
 * @property string|null $card_brand
 * @property string|null $duffel_offer_request_id
 * @property string|null $duffel_offer_id
 * @property string $status
 * @property int|null $booked_by_user_id
 * @property int|null $customer_user_id
 * @property int|null $provider_account_id
 * @property int|null $provider_client_id
 * @property string $origin
 * @property string $destination
 * @property Carbon|null $departure_date
 * @property Carbon|null $return_date
 * @property int $passengers_count
 * @property string|null $cabin_class
 * @property string|null $total_amount
 * @property string|null $total_currency
 * @property string|null $refund_amount
 * @property string|null $refund_currency
 * @property array<string, mixed>|null $search_params
 * @property array<string, mixed>|null $offer_snapshot
 * @property array<int, mixed>|null $passenger_details
 * @property Carbon|null $expires_at
 * @property Carbon|null $confirmed_at
 * @property Carbon|null $cancelled_at
 * @property string|null $failure_reason
 * @property Carbon|null $created_at
 * @property Carbon|null $updated_at
 */
class FlightBooking extends Model
{
    /** @use HasFactory<FlightBookingFactory> */
    use HasFactory;

    public const STATUS_PENDING = 'pending';

    public const STATUS_CONFIRMED = 'confirmed';

    public const STATUS_FAILED = 'failed';

    public const STATUS_CANCELLED = 'cancelled';

    public const STATUS_ACTION_REQUIRED = 'action-required';

    /**
     * @return array<int, string>
     */
    public static function statuses(): array
    {
        return [
            self::STATUS_PENDING,
            self::STATUS_CONFIRMED,
            self::STATUS_FAILED,
            self::STATUS_CANCELLED,
            self::STATUS_ACTION_REQUIRED,
        ];
    }

    /**
     * @var list<string>
     */
    protected $fillable = [
        'reference',
        'duffel_order_id',
        'duffel_booking_reference',
        'duffel_three_d_secure_session_id',
        'card_last_4_digits',
        'card_brand',
        'duffel_offer_request_id',
        'duffel_offer_id',
        'status',
        'booked_by_user_id',
        'customer_user_id',
        'provider_account_id',
        'provider_client_id',
        'origin',
        'destination',
        'departure_date',
        'return_date',
        'passengers_count',
        'cabin_class',
        'total_amount',
        'total_currency',
        'refund_amount',
        'refund_currency',
        'search_params',
        'offer_snapshot',
        'passenger_details',
        'expires_at',
        'confirmed_at',
        'cancelled_at',
        'failure_reason',
    ];

    /** @return BelongsTo<User, $this> */
    public function bookedBy(): BelongsTo
    {
        return $this->belongsTo(User::class, 'booked_by_user_id');
    }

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

    /** @return BelongsTo<ProviderClient, $this> */
    public function providerClient(): BelongsTo
    {
        return $this->belongsTo(ProviderClient::class);
    }

    /**
     * @return array<string, string>
     */
    protected function casts(): array
    {
        return [
            'departure_date' => 'date',
            'return_date' => 'date',
            'search_params' => 'array',
            'offer_snapshot' => 'array',
            'passenger_details' => 'array',
            'expires_at' => 'datetime',
            'confirmed_at' => 'datetime',
            'cancelled_at' => 'datetime',
        ];
    }
}
