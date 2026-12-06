<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Models\ProviderAccount;
use App\Models\ProviderApplication;
use App\Models\ProviderMember;
use App\Models\ProviderProfile;
use App\Support\AuditLogger;
use App\Support\MarketplacePresenter;
use App\Support\PaginationPresenter;
use Illuminate\Foundation\Auth\Access\AuthorizesRequests;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Validation\Rule;
use Inertia\Inertia;
use Inertia\Response;

class ProviderApplicationController extends Controller
{
    use AuthorizesRequests;

    public function index(Request $request): Response
    {
        $status = $request->query('status', '');
        $query = $request->query('q', '');

        $applicationPage = ProviderApplication::query()
            ->when($status !== '', fn ($builder) => $builder->where('status', $status))
            ->when($query !== '', fn ($builder) => $builder->where(function ($inner) use ($query) {
                $inner->where('business_name', 'like', "%{$query}%")
                    ->orWhere('contact_name', 'like', "%{$query}%")
                    ->orWhere('email', 'like', "%{$query}%");
            }))
            ->orderByDesc('created_at')
            ->paginate(20);

        return Inertia::render('admin/provider-applications', [
            'applications' => $applicationPage->getCollection()
                ->map(fn (ProviderApplication $application) => MarketplacePresenter::application($application))
                ->all(),
            'pagination' => PaginationPresenter::meta($applicationPage),
            'filters' => ['status' => $status, 'q' => $query],
        ]);
    }

    public function show(ProviderApplication $application): Response
    {
        $this->authorize('view', $application);

        $application->load(['applicant', 'reviewer']);

        return Inertia::render('admin/provider-application-detail', [
            'application' => MarketplacePresenter::application($application),
        ]);
    }

    /**
     * Review decision: approve (activates account + public profile + owner
     * membership), reject, or request more information. Every decision is
     * audit-logged.
     */
    public function review(Request $request, ProviderApplication $application): RedirectResponse
    {
        $this->authorize('review', ProviderApplication::class);

        $validated = $request->validate([
            'action' => ['required', Rule::in([
                ProviderApplication::STATUS_APPROVED,
                ProviderApplication::STATUS_REJECTED,
                ProviderApplication::STATUS_INFO_REQUESTED,
            ])],
        ]);

        DB::transaction(function () use ($request, $application, $validated): void {
            $application->update([
                'status' => $validated['action'],
                'reviewed_by' => $request->user()->id,
                'reviewed_at' => now(),
            ]);

            if ($validated['action'] === ProviderApplication::STATUS_APPROVED) {
                $account = $application->provider_account_id !== null
                    ? ProviderAccount::query()->findOrFail($application->provider_account_id)
                    : ProviderAccount::query()->create([
                        'owner_user_id' => $application->applicant_user_id,
                        'provider_type' => $application->provider_type,
                        'status' => ProviderAccount::STATUS_APPROVED,
                    ]);

                $account->update([
                    'provider_type' => $application->provider_type,
                    'status' => ProviderAccount::STATUS_APPROVED,
                ]);

                ProviderProfile::query()->updateOrCreate(
                    ['provider_account_id' => $account->id],
                    [
                        'name' => $application->business_name,
                        'description' => $application->services_summary,
                        'location' => $application->location,
                        'operating_hours' => $application->hours,
                        'destinations' => $application->destinations,
                        'languages' => $application->languages,
                        'is_public' => true,
                    ],
                );

                ProviderMember::query()->updateOrCreate(
                    ['provider_account_id' => $account->id, 'user_id' => $application->applicant_user_id],
                    ['role' => ProviderMember::ROLE_OWNER, 'status' => 'active'],
                );

                $application->update(['provider_account_id' => $account->id]);
            }

            AuditLogger::log(
                $request->user(),
                match ($validated['action']) {
                    ProviderApplication::STATUS_APPROVED => 'Approved provider application',
                    ProviderApplication::STATUS_REJECTED => 'Rejected provider application',
                    default => 'Requested more information on provider application',
                },
                $application,
                ['subject_label' => $application->business_name],
            );
        });

        return back();
    }
}
