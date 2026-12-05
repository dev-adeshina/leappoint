<?php

namespace App\Models;

use Database\Factories\ConsultationTypeFactory;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;

/**
 * @property int $id
 * @property int $provider_account_id
 * @property string $title
 * @property string|null $description
 * @property bool $is_free
 * @property int $duration_minutes
 * @property string|null $price
 * @property string|null $currency
 * @property string $format
 * @property string $timezone
 * @property bool $auto_confirm
 * @property string $status
 */
class ConsultationType extends Model
{
    /** @use HasFactory<ConsultationTypeFactory> */
    use HasFactory;

    public const FORMAT_ONLINE = 'online';

    public const FORMAT_PHONE = 'phone';

    public const FORMAT_IN_PERSON = 'in_person';

    protected $guarded = [];

    protected function casts(): array
    {
        return [
            'is_free' => 'boolean',
            'auto_confirm' => 'boolean',
            'price' => 'decimal:2',
        ];
    }

    /** @return BelongsTo<ProviderAccount, $this> */
    public function providerAccount(): BelongsTo
    {
        return $this->belongsTo(ProviderAccount::class);
    }

    /** @return HasMany<ConsultationAvailability, $this> */
    public function availability(): HasMany
    {
        return $this->hasMany(ConsultationAvailability::class);
    }

    /** @return HasMany<Appointment, $this> */
    public function appointments(): HasMany
    {
        return $this->hasMany(Appointment::class);
    }
}
