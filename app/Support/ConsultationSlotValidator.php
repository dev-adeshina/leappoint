<?php

namespace App\Support;

use App\Models\ConsultationType;
use Carbon\CarbonImmutable;
use Illuminate\Validation\ValidationException;

/**
 * Server-side rules for consultation start times: the slot must fall in an
 * active availability window and respect the consultation's lead time.
 */
class ConsultationSlotValidator
{
    /**
     * Parse a "slot-Y-m-d H:i" id and validate it.
     */
    public static function parse(string $slot, ConsultationType $consultation, string $errorKey = 'slot'): CarbonImmutable
    {
        $raw = str_starts_with($slot, 'slot-') ? substr($slot, 5) : $slot;

        try {
            $start = CarbonImmutable::createFromFormat('Y-m-d H:i', $raw, $consultation->timezone);
        } catch (\Throwable) {
            $start = null;
        }

        if ($start === null) {
            throw ValidationException::withMessages([
                $errorKey => 'That time is no longer available. Please choose another slot.',
            ]);
        }

        self::ensureAvailable($start, $consultation, $errorKey);

        return $start;
    }

    /**
     * Ensure a start time falls inside an active availability window and
     * respects the consultation's lead time.
     */
    public static function ensureAvailable(CarbonImmutable $start, ConsultationType $consultation, string $errorKey = 'slot'): void
    {
        $leadTimeOk = $start->gte(
            CarbonImmutable::now($consultation->timezone)->addMinutes($consultation->lead_time_minutes),
        );

        $withinWindow = $consultation->availability()
            ->where('is_active', true)
            ->get()
            ->contains(function ($rule) use ($start): bool {
                $matchesDay = $rule->specific_date !== null
                    ? $rule->specific_date->isSameDay($start)
                    : $rule->day_of_week === (int) $start->format('w');

                if (! $matchesDay) {
                    return false;
                }

                $windowStart = CarbonImmutable::parse($start->toDateString().' '.$rule->start_time, $start->getTimezone());
                $windowEnd = CarbonImmutable::parse($start->toDateString().' '.$rule->end_time, $start->getTimezone());

                return $start->gte($windowStart) && $start->lt($windowEnd);
            });

        if (! $leadTimeOk || ! $withinWindow) {
            throw ValidationException::withMessages([
                $errorKey => 'That time is no longer available. Please choose another slot.',
            ]);
        }
    }
}
