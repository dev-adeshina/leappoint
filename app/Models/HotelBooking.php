<?php

namespace App\Models;

use Database\Factories\HotelBookingFactory;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Support\Carbon;

/**
 * A hotel booking made through Duffel Stays — directly by a customer
 * or by a provider for one of their clients.
 *
 * @property int $id
 * @property string $reference
 * @property string|null $duffel_booking_id
 * @property string|null $duffel_quote_id
 * @property string|null $duffel_rate_id
 * @property string|null $duffel_search_result_id
 * @property string|null $duffel_three_d_secure_session_id
 * @property string|null $card_last_4_digits
 * @property string|null $card_brand
 * @property string $status
 * @property int|null $booked_by_user_id
 * @property int|null $customer_user_id
 * @property int|null $provider_account_id
 * @property int|null $provider_client_id
 * @property string $accommodation_name
 * @property Carbon|null $check_in_date
 * @property Carbon|null $check_out_date
 * @property int $rooms_count
 * @property int $guests_count
 * @property string|null $total_amount
 * @property string|null $total_currency
 * @property string|null $refund_amount
 * @property string|null $refund_currency
 * @property array<string, mixed>|null $search_params
 * @property array<string, mixed>|null $accommodation_snapshot
 * @property array<string, mixed>|null $rate_snapshot
 * @property array<int, mixed>|null $guest_details
 * @property string|null $special_requests
 * @property array<string, mixed>|null $key_collection
 * @property Carbon|null $expires_at
 * @property Carbon|null $confirmed_at
 * @property Carbon|null $cancelled_at
 * @property string|null $failure_reason
 * @property Carbon|null $created_at
 * @property Carbon|null $updated_at
 */
class HotelBooking extends Model
{
    /** @use HasFactory<HotelBookingFactory> */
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
        'duffel_booking_id',
        'duffel_quote_id',
        'duffel_rate_id',
        'duffel_search_result_id',
        'duffel_three_d_secure_session_id',
        'card_last_4_digits',
        'card_brand',
        'status',
        'booked_by_user_id',
        'customer_user_id',
        'provider_account_id',
        'provider_client_id',
        'accommodation_name',
        'check_in_date',
        'check_out_date',
        'rooms_count',
        'guests_count',
        'total_amount',
        'total_currency',
        'refund_amount',
        'refund_currency',
        'search_params',
        'accommodation_snapshot',
        'rate_snapshot',
        'guest_details',
        'special_requests',
        'key_collection',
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
            'check_in_date' => 'date',
            'check_out_date' => 'date',
            'search_params' => 'array',
            'accommodation_snapshot' => 'array',
            'rate_snapshot' => 'array',
            'guest_details' => 'array',
            'key_collection' => 'array',
            'expires_at' => 'datetime',
            'confirmed_at' => 'datetime',
            'cancelled_at' => 'datetime',
        ];
    }
}
