<?php

namespace App\Http\Controllers\Provider;

use App\Http\Controllers\Controller;
use App\Models\Appointment;
use App\Models\ConsultationAvailability;
use App\Models\ConsultationType;
use App\Models\ProviderAccount;
use App\Notifications\AppointmentBooked;
use App\Support\ConsultationSlotValidator;
use App\Support\Currencies;
use App\Support\MarketplacePresenter;
use App\Support\PaginationPresenter;
use Carbon\CarbonImmutable;
use Illuminate\Foundation\Auth\Access\AuthorizesRequests;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Notification;
use Illuminate\Validation\Rule;
use Illuminate\Validation\ValidationException;
use Inertia\Inertia;
use Inertia\Response;

class AppointmentController extends Controller
{
    use AuthorizesRequests;

    /**
     * Provider appointments, consultation types and availability for every
     * approved provider account the signed-in user belongs to.
     */
    public function index(Request $request): Response
    {
        $accountIds = $this->accountIdsFor($request);

        $appointmentPage = Appointment::query()
            ->with(['consultationType', 'providerAccount.profile', 'customer', 'payments'])
            ->whereIn('provider_account_id', $accountIds)
            ->orderBy('starts_at')
            ->paginate(20);

        $consultationTypes = ConsultationType::query()
            ->with('providerAccount.profile')
            ->whereIn('provider_account_id', $accountIds)
            ->orderBy('title')
            ->get();

        $availability = ConsultationAvailability::query()
            ->with('consultationType')
            ->whereIn('consultation_type_id', $consultationTypes->pluck('id'))
            ->orderBy('day_of_week')
            ->get();

        $providerAccounts = ProviderAccount::query()
            ->with('profile')
            ->whereIn('id', $accountIds)
            ->get()
            ->map(fn (ProviderAccount $account) => [
                'id' => (string) $account->id,
                'name' => $account->profile->name,
            ])
            ->all();

        return Inertia::render('provider/appointments', [
            'appointments' => $appointmentPage->getCollection()
                ->map(fn (Appointment $appointment) => MarketplacePresenter::appointment($appointment))
                ->all(),
            'pagination' => PaginationPresenter::meta($appointmentPage),
            'consultationTypes' => $consultationTypes
                ->map(fn (ConsultationType $type) => MarketplacePresenter::consultation($type))
                ->all(),
            'availability' => $availability
                ->map(fn (ConsultationAvailability $rule) => MarketplacePresenter::availability($rule))
                ->all(),
            'providerAccounts' => $providerAccounts,
            'currencies' => Currencies::supported(),
            'defaultCurrency' => Currencies::defaultCode(),
        ]);
    }

    /**
     * Update an appointment outcome (completed / cancelled / no-show / confirmed)
     * or store the meeting details for an online consultation.
     */
    public function update(Request $request, Appointment $appointment): RedirectResponse
    {
        $this->authorize('update', $appointment);

        $validated = $request->validate([
            'status' => ['sometimes', Rule::in([
                Appointment::STATUS_COMPLETED,
                Appointment::STATUS_CANCELLED,
                Appointment::STATUS_NO_SHOW,
                Appointment::STATUS_CONFIRMED,
            ])],
            // Rendered as a "Join meeting" link for the customer, so only
            // http(s) URLs are acceptable (no javascript:, data:, …).
            'meetingDetails' => ['sometimes', 'nullable', 'string', 'max:2048', 'regex:/\Ahttps?:\/\/[^\s]+\z/i'],
        ]);

        if (array_key_exists('meetingDetails', $validated)
            && $validated['meetingDetails'] !== $appointment->meeting_details) {
            $appointment->update(['meeting_details' => $validated['meetingDetails']]);

            if (! empty($validated['meetingDetails'])) {
                $this->notifyCustomer($appointment, 'A meeting link is ready for '
                    .$appointment->consultationType->title.' on '
                    .$appointment->starts_at->format('D j M Y H:i')
                    .' ('.$appointment->timezone.').');
            }
        }

        if (isset($validated['status']) && $validated['status'] !== $appointment->status) {
            $appointment->update(['status' => $validated['status']]);

            $appointment->statusHistory()->create([
                'status' => $validated['status'],
                'changed_by' => $request->user()->id,
                'note' => 'Updated by provider.',
            ]);

            $this->notifyCustomer($appointment, 'Your appointment for '
                .$appointment->consultationType->title.' on '
                .$appointment->starts_at->format('D j M Y H:i')
                .' ('.$appointment->timezone.') was marked '
                .str_replace('_', ' ', $validated['status']).' by the provider.');
        }

        return back();
    }

    /**
     * Move an appointment to a new time, re-validating availability and
     * overlaps on the server.
     */
    public function reschedule(Request $request, Appointment $appointment): RedirectResponse
    {
        $this->authorize('reschedule', $appointment);

        $validated = $request->validate([
            'startsAt' => ['required', 'date'],
        ]);

        $consultation = $appointment->consultationType;
        $start = CarbonImmutable::parse($validated['startsAt'], $consultation->timezone);
        $end = $start->addMinutes($consultation->duration_minutes);

        try {
            ConsultationSlotValidator::ensureAvailable($start, $consultation, 'startsAt');
        } catch (ValidationException $exception) {
            return back()->withErrors($exception->errors());
        }

        $overlaps = Appointment::query()
            ->whereKeyNot($appointment->id)
            ->where('consultation_type_id', $consultation->id)
            ->where('status', '!=', Appointment::STATUS_CANCELLED)
            ->where('starts_at', '<', $end)
            ->where('ends_at', '>', $start)
            ->exists();

        if ($overlaps) {
            return back()->withErrors(['startsAt' => 'Another appointment already overlaps that time.']);
        }

        // Resolving a customer's reschedule request confirms the new time;
        // a direct provider reschedule keeps the existing status.
        $newStatus = $appointment->status === Appointment::STATUS_RESCHEDULING_REQUESTED
            ? Appointment::STATUS_CONFIRMED
            : $appointment->status;

        $appointment->update([
            'starts_at' => $start,
            'ends_at' => $end,
            'status' => $newStatus,
        ]);

        $appointment->statusHistory()->create([
            'status' => $newStatus,
            'changed_by' => $request->user()->id,
            'note' => 'Rescheduled by provider to '.$start->format('D j M Y H:i').' ('.$consultation->timezone.').',
        ]);

        $this->notifyCustomer($appointment, 'Your appointment for '.$consultation->title
            .' was rescheduled to '.$start->format('D j M Y H:i')
            .' ('.$consultation->timezone.').');

        return back();
    }

    /**
     * Tell the customer about a provider-side appointment change.
     */
    private function notifyCustomer(Appointment $appointment, string $description): void
    {
        if ($appointment->customer !== null) {
            Notification::send($appointment->customer, new AppointmentBooked(
                'Appointment update',
                $description,
                '/customer/appointments',
            ));
        }
    }

    /**
     * Add an availability window for one of the user's consultation types.
     */
    public function storeAvailability(Request $request): RedirectResponse
    {
        $consultationTypeIds = ConsultationType::query()
            ->whereIn('provider_account_id', $this->accountIdsFor($request))
            ->pluck('id')
            ->all();

        $validated = $request->validate([
            'consultationTypeId' => ['required', Rule::in($consultationTypeIds)],
            'dayOfWeek' => ['nullable', 'integer', 'between:0,6'],
            'specificDate' => ['nullable', 'date'],
            'startTime' => ['required', 'date_format:H:i'],
            'endTime' => ['required', 'date_format:H:i', 'after:startTime'],
            'isActive' => ['nullable', 'boolean'],
        ]);

        $consultation = ConsultationType::query()->findOrFail((int) $validated['consultationTypeId']);

        $this->authorize('update', $consultation);

        $hasDay = isset($validated['dayOfWeek']);
        $hasDate = ! empty($validated['specificDate']);

        if ($hasDay === $hasDate) {
            return back()->withErrors(['dayOfWeek' => 'Choose either a weekday or a specific date.'])->withInput();
        }

        $overlaps = ConsultationAvailability::query()
            ->where('consultation_type_id', $consultation->id)
            ->where(fn ($builder) => $hasDay
                ? $builder->where('day_of_week', (int) $validated['dayOfWeek'])
                : $builder->whereDate('specific_date', $validated['specificDate']))
            ->where('start_time', '<', $validated['endTime'])
            ->where('end_time', '>', $validated['startTime'])
            ->exists();

        if ($overlaps) {
            return back()->withErrors(['startTime' => 'That window overlaps an existing availability rule.'])->withInput();
        }

        ConsultationAvailability::query()->create([
            'consultation_type_id' => $consultation->id,
            'day_of_week' => $hasDay ? (int) $validated['dayOfWeek'] : null,
            'specific_date' => $hasDate ? $validated['specificDate'] : null,
            'start_time' => $validated['startTime'],
            'end_time' => $validated['endTime'],
            'timezone' => $consultation->timezone,
            'is_active' => (bool) ($validated['isActive'] ?? true),
        ]);

        return back();
    }

    /**
     * Edit an availability window: its weekday/specific date, times, or
     * active state.
     */
    public function updateAvailability(Request $request, ConsultationAvailability $availability): RedirectResponse
    {
        $this->authorize('update', $availability->consultationType);

        $validated = $request->validate([
            'dayOfWeek' => ['sometimes', 'nullable', 'integer', 'between:0,6'],
            'specificDate' => ['sometimes', 'nullable', 'date'],
            'startTime' => ['sometimes', 'date_format:H:i'],
            'endTime' => ['sometimes', 'date_format:H:i'],
            'isActive' => ['sometimes', 'boolean'],
        ]);

        $start = $validated['startTime'] ?? substr((string) $availability->start_time, 0, 5);
        $end = $validated['endTime'] ?? substr((string) $availability->end_time, 0, 5);

        if ($end <= $start) {
            return back()->withErrors(['endTime' => 'The end time must be after the start time.']);
        }

        // Weekday and specific date are alternatives: when either is being
        // changed, exactly one of the resulting values may be set.
        $changesSchedule = array_key_exists('dayOfWeek', $validated)
            || array_key_exists('specificDate', $validated);

        $newDayOfWeek = array_key_exists('dayOfWeek', $validated)
            ? $validated['dayOfWeek']
            : $availability->day_of_week;
        $newSpecificDate = array_key_exists('specificDate', $validated)
            ? $validated['specificDate']
            : $availability->specific_date?->format('Y-m-d');

        if ($changesSchedule && (($newDayOfWeek === null) === (empty($newSpecificDate)))) {
            return back()->withErrors(['dayOfWeek' => 'Choose either a weekday or a specific date.'])->withInput();
        }

        $overlaps = ConsultationAvailability::query()
            ->where('consultation_type_id', $availability->consultation_type_id)
            ->whereKeyNot($availability->id)
            ->where(fn ($builder) => $newDayOfWeek !== null
                ? $builder->where('day_of_week', (int) $newDayOfWeek)
                : $builder->whereDate('specific_date', $newSpecificDate))
            ->where('start_time', '<', $end)
            ->where('end_time', '>', $start)
            ->exists();

        if ($overlaps) {
            return back()->withErrors(['startTime' => 'That window overlaps an existing availability rule.'])->withInput();
        }

        $availability->update([
            'day_of_week' => $changesSchedule ? $newDayOfWeek : $availability->day_of_week,
            'specific_date' => $changesSchedule ? $newSpecificDate : $availability->specific_date,
            'start_time' => $start,
            'end_time' => $end,
            'is_active' => (bool) ($validated['isActive'] ?? $availability->is_active),
        ]);

        return back();
    }

    /**
     * Remove an availability window.
     */
    public function destroyAvailability(ConsultationAvailability $availability): RedirectResponse
    {
        $this->authorize('update', $availability->consultationType);

        $availability->delete();

        return back();
    }

    /**
     * Create a consultation type for one of the user's provider accounts.
     */
    public function storeType(Request $request): RedirectResponse
    {
        if ($request->filled('currency')) {
            $request->merge(['currency' => strtoupper((string) $request->input('currency'))]);
        }

        $validated = $request->validate([
            'providerAccountId' => ['required', Rule::in($this->accountIdsFor($request))],
            'title' => ['required', 'string', 'max:255'],
            'description' => ['nullable', 'string', 'max:2000'],
            'duration' => ['required', 'integer', 'min:5', 'max:480'],
            'format' => ['required', Rule::in([
                ConsultationType::FORMAT_ONLINE,
                ConsultationType::FORMAT_PHONE,
                ConsultationType::FORMAT_IN_PERSON,
            ])],
            'timezone' => ['nullable', 'string', 'max:64'],
            'isFree' => ['nullable', 'boolean'],
            'price' => ['nullable', 'numeric', 'min:0'],
            'currency' => ['nullable', Currencies::rule()],
        ]);

        $isFree = (bool) ($validated['isFree'] ?? false);

        if (! $isFree && empty($validated['price'])) {
            return back()->withErrors([
                'price' => 'Paid consultations need a price above zero — or tick “Free”.',
            ])->withInput();
        }

        $account = ProviderAccount::query()->findOrFail((int) $validated['providerAccountId']);

        $this->authorize('create', [ConsultationType::class, $account]);

        ConsultationType::query()->create([
            'provider_account_id' => $account->id,
            'title' => $validated['title'],
            'description' => $validated['description'] ?? null,
            'is_free' => $isFree,
            'duration_minutes' => $validated['duration'],
            'price' => $isFree ? null : $validated['price'],
            'currency' => Currencies::normalize($validated['currency'] ?? null),
            'format' => $validated['format'],
            'timezone' => $validated['timezone'] ?? 'Europe/London',
            'lead_time_minutes' => 60,
            'buffer_minutes' => 0,
            'booking_window_days' => 30,
            'cancellation_terms' => 'Free rescheduling up to 24 hours before.',
            'status' => 'active',
        ]);

        return back();
    }

    /**
     * Approved provider account ids the signed-in user owns or actively belongs to.
     *
     * @return array<int, int>
     */
    private function accountIdsFor(Request $request): array
    {
        $user = $request->user();

        if ($user->isAdmin()) {
            return ProviderAccount::query()
                ->where('status', ProviderAccount::STATUS_APPROVED)
                ->pluck('id')
                ->all();
        }

        $owned = $user->ownedProviderAccounts()
            ->where('status', ProviderAccount::STATUS_APPROVED)
            ->pluck('id');

        $memberOf = $user->providerMemberships()
            ->where('status', 'active')
            ->whereHas('providerAccount', fn ($query) => $query->where('status', ProviderAccount::STATUS_APPROVED))
            ->pluck('provider_account_id');

        return $owned->merge($memberOf)->unique()->values()->all();
    }
}
