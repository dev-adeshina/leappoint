<?php

namespace App\Models;

use Database\Factories\AppointmentStatusHistoryFactory;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

/**
 * @property int $id
 * @property int $appointment_id
 * @property string $status
 * @property int|null $changed_by
 * @property string|null $note
 */
class AppointmentStatusHistory extends Model
{
    /** @use HasFactory<AppointmentStatusHistoryFactory> */
    use HasFactory;

    protected $guarded = [];

    /** @return BelongsTo<Appointment, $this> */
    public function appointment(): BelongsTo
    {
        return $this->belongsTo(Appointment::class);
    }

    /** @return BelongsTo<User, $this> */
    public function changer(): BelongsTo
    {
        return $this->belongsTo(User::class, 'changed_by');
    }
}
