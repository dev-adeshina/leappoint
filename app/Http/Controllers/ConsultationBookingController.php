<?php

namespace App\Http\Controllers;

use App\Models\Appointment;
use App\Models\ConsultationType;
use App\Support\MarketplacePresenter;
use Carbon\CarbonImmutable;
use Inertia\Inertia;
use Inertia\Response;

class ConsultationBookingController extends Controller
{
    /**
     * Booking page for one consultation type, with slots generated from
     * its weekly availability rules for the next 14 days. A slot is
     * unavailable when an existing appointment starts at the same time.
     */
    public function show(ConsultationType $consultation): Response
    {
        abort_unless($consultation->status === 'active', 404);

        $consultation->load(['providerAccount.profile', 'availability', 'appointments']);

        $bookedStarts = $consultation->appointments
            ->whereNotIn('status', [Appointment::STATUS_CANCELLED])
            ->map(fn (Appointment $appointment) => $appointment->starts_at->format('Y-m-d H:i'))
            ->all();

        $slots = [];
        $cursor = CarbonImmutable::now($consultation->timezone)->startOfDay();

        for ($day = 0; $day < 14 && count($slots) < 12; $day++) {
            $date = $cursor->addDays($day);
            $dow = (int) $date->format('w');

            foreach ($consultation->availability->where('is_active', true) as $rule) {
                $matchesDay = $rule->specific_date !== null
                    ? $rule->specific_date->isSameDay($date)
                    : $rule->day_of_week === $dow;

                if (! $matchesDay) {
                    continue;
                }

                $start = CarbonImmutable::parse($date->toDateString().' '.$rule->start_time, $consultation->timezone);
                $keys = [$start->format('Y-m-d H:i')];

                $secondStart = $start->addHours(2);
                $end = CarbonImmutable::parse($date->toDateString().' '.$rule->end_time, $consultation->timezone);

                if ($secondStart->lt($end)) {
                    $keys[] = $secondStart->format('Y-m-d H:i');
                }

                foreach ($keys as $key) {
                    if (count($slots) >= 12) {
                        break;
                    }

                    $slotStart = CarbonImmutable::parse($key, $consultation->timezone);

                    $slots[] = [
                        'id' => 'slot-'.$key,
                        'consultationTypeId' => (string) $consultation->id,
                        'startsAtLabel' => $slotStart->format('D j M Y'),
                        'startsAtTimeLabel' => $slotStart->format('H:i'),
                        'isAvailable' => $slotStart->isFuture()
                            && ! in_array($key, $bookedStarts, true),
                    ];
                }
            }
        }

        return Inertia::render('customer/book-consultation', [
            'consultation' => MarketplacePresenter::consultation($consultation),
            'slots' => $slots,
        ]);
    }
}
