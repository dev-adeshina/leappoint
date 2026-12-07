<?php

namespace App\Http\Controllers;

use App\Models\Appointment;
use App\Models\ConsultationType;
use App\Notifications\AppointmentBooked;
use App\Support\ConsultationSlotValidator;
use App\Support\Currencies;
use App\Support\MarketplacePresenter;
use App\Support\PaginationPresenter;
use App\Support\Payments\PaymentService;
use Illuminate\Foundation\Auth\Access\AuthorizesRequests;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Log;
use Illuminate\Support\Facades\Notification;
use Illuminate\Validation\ValidationException;
use Inertia\Inertia;
use Inertia\Response;
use RuntimeException;

class AppointmentController extends Controller
{
    use AuthorizesRequests;

    /**
     * Signed-in customer's appointments (upcoming + past), from the database.
     */
    public function index(Request $request): Response
    {
        $appointmentPage = Appointment::query()
            ->with(['consultationType', 'providerAccount.profile', 'customer', 'payments', 'reviews.user', 'reviews.providerAccount.profile'])
            ->where('customer_user_id', $request->user()->id)
            ->orderBy('starts_at')
            ->paginate(20);

        return Inertia::render('customer/appointments', [
            'appointments' => $appointmentPage->getCollection()
                ->map(function (Appointment $appointment) {
                    $review = $appointment->reviews->first();

                    return [
                        ...MarketplacePresenter::appointment($appointment),
                        'canReview' => $appointment->status === Appointment::STATUS_COMPLETED && $review === null,
                        'review' => $review !== null ? MarketplacePresenter::review($review) : null,
                    ];
                })
                ->all(),
            'pagination' => PaginationPresenter::meta($appointmentPage),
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

        $slotStart = ConsultationSlotValidator::parse($validated['slot'], $consultation);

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

        Notification::send($consultation->providerAccount->owner, new AppointmentBooked(
            'New consultation booking',
            "{$request->user()->name} booked {$consultation->title} on {$slotStart->format('D j M Y H:i')} ({$consultation->timezone})."
                .($appointment->status === Appointment::STATUS_AWAITING_PAYMENT ? ' Awaiting payment.' : ''),
            '/provider/appointments',
        ));

        if (! $consultation->is_free) {
            $payments = app(PaymentService::class);
            $payment = $payments->createPayment(
                $request->user(),
                $appointment,
                (float) $consultation->price,
                $consultation->currency ?? Currencies::defaultCode(),
            );

            try {
                $initialized = $payments->initialize($payment);
            } catch (RuntimeException $e) {
                Log::warning('Payment gateway initialization failed', [
                    'payment_reference' => $payment->reference,
                    'gateway' => $payment->gateway,
                    'user_id' => $request->user()->id,
                    'error' => $e->getMessage(),
                ]);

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
     * Customer cancellation of an upcoming appointment.
     */
    public function cancel(Request $request, Appointment $appointment): RedirectResponse
    {
        $this->authorize('cancel', $appointment);

        if (! in_array($appointment->status, [
            Appointment::STATUS_AWAITING_PAYMENT,
            Appointment::STATUS_REQUESTED,
            Appointment::STATUS_CONFIRMED,
            Appointment::STATUS_RESCHEDULING_REQUESTED,
        ], true)) {
            return back()->withErrors(['appointment' => 'This appointment can no longer be cancelled.']);
        }

        $appointment->update(['status' => Appointment::STATUS_CANCELLED]);

        $appointment->statusHistory()->create([
            'status' => Appointment::STATUS_CANCELLED,
            'changed_by' => $request->user()->id,
            'note' => 'Cancelled by customer.',
        ]);

        $this->notifyProvider($appointment, $request->user()->name.' cancelled '
            .$appointment->consultationType->title.' on '
            .$appointment->starts_at->format('D j M Y H:i')
            .' ('.$appointment->timezone.').');

        return back();
    }

    /**
     * Customer request to reschedule; the provider proposes a new time.
     */
    public function requestReschedule(Request $request, Appointment $appointment): RedirectResponse
    {
        $this->authorize('reschedule', $appointment);

        if (! in_array($appointment->status, [
            Appointment::STATUS_AWAITING_PAYMENT,
            Appointment::STATUS_REQUESTED,
            Appointment::STATUS_CONFIRMED,
        ], true)) {
            return back()->withErrors(['appointment' => 'This appointment cannot be rescheduled right now.']);
        }

        $appointment->update(['status' => Appointment::STATUS_RESCHEDULING_REQUESTED]);

        $appointment->statusHistory()->create([
            'status' => Appointment::STATUS_RESCHEDULING_REQUESTED,
            'changed_by' => $request->user()->id,
            'note' => 'Reschedule requested by customer.',
        ]);

        $this->notifyProvider($appointment, $request->user()->name.' asked to reschedule '
            .$appointment->consultationType->title.' on '
            .$appointment->starts_at->format('D j M Y H:i')
            .' ('.$appointment->timezone.'). Please propose a new time from your appointments page.');

        return back();
    }

    /**
     * Tell the provider side (account owner) about a customer action.
     */
    private function notifyProvider(Appointment $appointment, string $description): void
    {
        $owner = $appointment->providerAccount?->owner;

        if ($owner !== null) {
            Notification::send($owner, new AppointmentBooked(
                'Appointment update',
                $description,
                '/provider/appointments',
            ));
        }
    }
}
