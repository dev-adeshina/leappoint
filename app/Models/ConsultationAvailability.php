<?php

namespace App\Models;

use Database\Factories\ConsultationAvailabilityFactory;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Support\Carbon;

/**
 * @property int $id
 * @property int $consultation_type_id
 * @property int|null $day_of_week
 * @property Carbon|null $specific_date
 * @property string $start_time
 * @property string $end_time
 * @property string $timezone
 * @property bool $is_active
 */
class ConsultationAvailability extends Model
{
    /** @use HasFactory<ConsultationAvailabilityFactory> */
    use HasFactory;

    protected $guarded = [];

    protected function casts(): array
    {
        return [
            'specific_date' => 'date',
            'is_active' => 'boolean',
        ];
    }

    /** @return BelongsTo<ConsultationType, $this> */
    public function consultationType(): BelongsTo
    {
        return $this->belongsTo(ConsultationType::class);
    }
}
