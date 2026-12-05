<?php

namespace App\Http\Controllers;

use App\Models\ProviderAccount;
use App\Models\ProviderApplication;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Validation\Rule;
use Inertia\Inertia;
use Inertia\Response;

class ProviderApplicationController extends Controller
{
    /**
     * Application form, or the signed-in applicant's latest application status.
     */
    public function create(Request $request): Response
    {
        $application = $request->user()?->providerApplications()
            ->latest('id')
            ->first();

        return Inertia::render('public/provider-application', [
            'application' => $application !== null ? [
                'reference' => 'APP-2026-'.str_pad((string) $application->id, 4, '0', STR_PAD_LEFT),
                'businessName' => $application->business_name,
                'status' => $application->status,
            ] : null,
        ]);
    }

    /**
     * Store a provider application for the signed-in user and create the
     * pending provider account it will activate on approval.
     */
    public function store(Request $request): RedirectResponse
    {
        $validated = $request->validate([
            'businessName' => ['required', 'string', 'max:255'],
            'providerType' => ['required', Rule::in(['Consultant', 'Travel agent', 'Tourism agency', 'Other travel professional', 'consultant', 'travel_agent', 'tourism_agency', 'other'])],
            'contactName' => ['required', 'string', 'max:255'],
            'email' => ['required', 'email', 'max:255'],
            'phone' => ['nullable', 'string', 'max:255'],
            'locations' => ['nullable', 'string', 'max:255'],
            'hours' => ['nullable', 'string', 'max:255'],
            'destinations' => ['nullable', 'string', 'max:255'],
            'languages' => ['nullable', 'string', 'max:255'],
            'servicesSummary' => ['required', 'string', 'min:20'],
            'details' => ['nullable', 'string', 'max:2000'],
            'terms' => ['accepted'],
        ]);

        $type = match ($validated['providerType']) {
            'Travel agent', 'travel_agent' => 'travel_agent',
            'Tourism agency', 'tourism_agency' => 'tourism_agency',
            'Other travel professional', 'other' => 'other',
            default => 'consultant',
        };

        DB::transaction(function () use ($request, $validated, $type): void {
            $account = ProviderAccount::query()->firstOrCreate(
                ['owner_user_id' => $request->user()->id],
                ['provider_type' => $type, 'status' => ProviderAccount::STATUS_PENDING_REVIEW],
            );

            ProviderApplication::query()->create([
                'applicant_user_id' => $request->user()->id,
                'provider_account_id' => $account->id,
                'business_name' => $validated['businessName'],
                'provider_type' => $type,
                'contact_name' => $validated['contactName'],
                'email' => $validated['email'],
                'phone' => $validated['phone'] ?? null,
                'location' => $validated['locations'] ?? null,
                'destinations' => $this->splitList($validated['destinations'] ?? null),
                'languages' => $this->splitList($validated['languages'] ?? null),
                'hours' => $validated['hours'] ?? null,
                'services_summary' => $validated['servicesSummary'],
                'details' => $validated['details'] ?? null,
                'status' => ProviderApplication::STATUS_PENDING,
            ]);
        });

        return redirect('/provider-application?status=pending')
            ->with('status', 'Application submitted for review.');
    }

    /**
     * @return array<int, string>|null
     */
    private function splitList(?string $value): ?array
    {
        if ($value === null || trim($value) === '') {
            return null;
        }

        $items = array_values(array_filter(array_map(
            fn (string $item): string => trim($item),
            explode(',', $value),
        ), fn (string $item): bool => $item !== ''));

        return $items === [] ? null : $items;
    }
}
