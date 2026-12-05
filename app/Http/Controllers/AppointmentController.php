<?php

namespace App\Http\Controllers;

use App\Models\Appointment;
use App\Models\ConsultationType;
use App\Support\MarketplacePresenter;
use App\Support\Payments\PaymentService;
use Carbon\CarbonImmutable;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Validation\ValidationException;
use Inertia\Inertia;
use Inertia\Response;
use RuntimeException;

class AppointmentController extends Controller
{
    /**
     * Signed-in customer's appointments (upcoming + past), from the database.
     */
    public function index(Request $request): Response
    {
        $appointments = Appointment::query()
            ->with(['consultationType', 'providerAccount.profile', 'customer', 'payments'])
            ->where('customer_user_id', $request->user()->id)
            ->orderBy('starts_at')
            ->get();

        return Inertia::render('customer/appointments', [
            'appointments' => $appointments
                ->map(fn (Appointment $appointment) => MarketplacePresenter::appointment($appointment))
                ->all(),
        ]);
    }

    /**
     * Book a consultation slot. The slot is re-validated server-side against
     * the consultation's availability rules and existing appointments inside
     * a transaction that locks the consultation row, preventing double-booking.
     */
    public function store(Request $request, ConsultationType $consultation): RedirectResponse
    {
        $validated = $request->validate([
            'slot' => ['required', 'string'],
        ]);

        $slotStart = $this->parseSlot($validated['slot'], $consultation);

        $appointment = DB::transaction(function () use ($request, $consultation, $slotStart): Appointment {
            $locked = ConsultationType::query()
                ->whereKey($consultation->id)
                ->lockForUpdate()
                ->firstOrFail();

            abort_unless($locked->status === 'active', 404);

            $overlapsConsultation = Appointment::query()
                ->where('consultation_type_id', $locked->id)
                ->where('status', '!=', Appointment::STATUS_CANCELLED)
                ->where('starts_at', $slotStart)
                ->exists();

            if ($overlapsConsultation) {
                throw ValidationException::withMessages([
                    'slot' => 'That time has just been booked. Please choose another slot.',
                ]);
            }

            $overlapsCustomer = Appointment::query()
                ->where('customer_user_id', $request->user()->id)
                ->where('status', '!=', Appointment::STATUS_CANCELLED)
                ->where('starts_at', '<', $slotStart->addMinutes($locked->duration_minutes))
                ->where('ends_at', '>', $slotStart)
                ->exists();

            if ($overlapsCustomer) {
                throw ValidationException::withMessages([
                    'slot' => 'You already have an appointment at that time. Please choose another slot.',
                ]);
            }

            do {
                $number = 'APT-2026-'.random_int(1000, 9999);
            } while (Appointment::query()->where('appointment_number', $number)->exists());

            $status = $locked->is_free
                ? ($locked->auto_confirm ? Appointment::STATUS_CONFIRMED : Appointment::STATUS_REQUESTED)
                : Appointment::STATUS_AWAITING_PAYMENT;

            $appointment = Appointment::query()->create([
                'appointment_number' => $number,
                'consultation_type_id' => $locked->id,
                'provider_account_id' => $locked->provider_account_id,
                'customer_user_id' => $request->user()->id,
                'starts_at' => $slotStart,
                'ends_at' => $slotStart->addMinutes($locked->duration_minutes),
                'timezone' => $locked->timezone,
                'status' => $status,
            ]);

            $appointment->statusHistory()->create([
                'status' => $status,
                'changed_by' => $request->user()->id,
                'note' => 'Booked by customer.',
            ]);

            return $appointment;
        });

        if (! $consultation->is_free) {
            $payments = app(PaymentService::class);
            $payment = $payments->createPayment(
                $request->user(),
                $appointment,
                (float) $consultation->price,
                $consultation->currency ?? 'GBP',
            );

            try {
                $initialized = $payments->initialize($payment);
            } catch (RuntimeException) {
                return redirect("/customer/appointments/book/{$consultation->id}")
                    ->withErrors(['slot' => 'Payment gateway is unavailable right now. Your time is held as awaiting payment — you can retry from your appointments.']);
            }

            return redirect($initialized['authorization_url']);
        }

        return redirect("/customer/appointments/book/{$consultation->id}?".http_build_query([
            'booked' => $appointment->appointment_number,
            'status' => $appointment->status,
        ]));
    }

    /**
     * Parse and validate a generated slot id ("slot-Y-m-d H:i") against the
     * consultation's weekly/specific-date availability windows.
     */
    private function parseSlot(string $slot, ConsultationType $consultation): CarbonImmutable
    {
        $raw = str_starts_with($slot, 'slot-') ? substr($slot, 5) : $slot;

        try {
            $start = CarbonImmutable::createFromFormat('Y-m-d H:i', $raw, $consultation->timezone);
        } catch (\Throwable) {
            $start = null;
        }

        if ($start === null) {
            throw ValidationException::withMessages([
                'slot' => 'That time is no longer available. Please choose another slot.',
            ]);
        }

        $leadTimeOk = $start->gte(CarbonImmutable::now($consultation->timezone)->addMinutes($consultation->lead_time_minutes));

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
                'slot' => 'That time is no longer available. Please choose another slot.',
            ]);
        }

        return $start;
    }
}
