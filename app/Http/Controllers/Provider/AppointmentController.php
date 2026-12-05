<?php

namespace App\Http\Controllers\Provider;

use App\Http\Controllers\Controller;
use App\Models\Appointment;
use App\Models\ConsultationAvailability;
use App\Models\ConsultationType;
use App\Models\ProviderAccount;
use App\Support\MarketplacePresenter;
use Illuminate\Foundation\Auth\Access\AuthorizesRequests;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Validation\Rule;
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

        $appointments = Appointment::query()
            ->with(['consultationType', 'providerAccount.profile', 'customer', 'payments'])
            ->whereIn('provider_account_id', $accountIds)
            ->orderBy('starts_at')
            ->get();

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
            'appointments' => $appointments
                ->map(fn (Appointment $appointment) => MarketplacePresenter::appointment($appointment))
                ->all(),
            'consultationTypes' => $consultationTypes
                ->map(fn (ConsultationType $type) => MarketplacePresenter::consultation($type))
                ->all(),
            'availability' => $availability
                ->map(fn (ConsultationAvailability $rule) => MarketplacePresenter::availability($rule))
                ->all(),
            'providerAccounts' => $providerAccounts,
        ]);
    }

    /**
     * Update an appointment outcome (completed / cancelled / no-show / confirmed).
     */
    public function update(Request $request, Appointment $appointment): RedirectResponse
    {
        $validated = $request->validate([
            'status' => ['required', Rule::in([
                Appointment::STATUS_COMPLETED,
                Appointment::STATUS_CANCELLED,
                Appointment::STATUS_NO_SHOW,
                Appointment::STATUS_CONFIRMED,
            ])],
        ]);

        $this->authorize('update', $appointment);

        $appointment->update(['status' => $validated['status']]);

        $appointment->statusHistory()->create([
            'status' => $validated['status'],
            'changed_by' => $request->user()->id,
            'note' => 'Updated by provider.',
        ]);

        return back();
    }

    /**
     * Create a consultation type for one of the user's provider accounts.
     */
    public function storeType(Request $request): RedirectResponse
    {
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
            'currency' => 'GBP',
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
