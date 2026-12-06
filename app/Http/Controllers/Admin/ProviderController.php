<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Models\ProviderAccount;
use App\Support\AuditLogger;
use App\Support\MarketplacePresenter;
use App\Support\PaginationPresenter;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Validation\Rule;
use Inertia\Inertia;
use Inertia\Response;

class ProviderController extends Controller
{
    public function index(Request $request): Response
    {
        $query = $request->query('q', '');

        $providerPage = ProviderAccount::query()
            ->with(['profile', 'owner'])
            ->withCount(['listings' => fn ($builder) => $builder->where('status', 'published')])
            ->when($query !== '', fn ($builder) => $builder->whereHas('profile', fn ($profile) => $profile
                ->where('name', 'like', "%{$query}%")
                ->orWhere('location', 'like', "%{$query}%")))
            ->orderBy('id')
            ->paginate(20);

        $providers = $providerPage->getCollection();

        return Inertia::render('admin/providers', [
            'providers' => $providers->map(fn (ProviderAccount $account) => [
                ...MarketplacePresenter::provider($account),
                'listingsCount' => $account->listings_count,
                'accountStatus' => $account->status,
            ])->all(),
            'pagination' => PaginationPresenter::meta($providerPage),
            'query' => $query,
        ]);
    }

    public function updateStatus(Request $request, ProviderAccount $provider): RedirectResponse
    {
        $validated = $request->validate([
            'status' => ['required', Rule::in([
                ProviderAccount::STATUS_APPROVED,
                ProviderAccount::STATUS_SUSPENDED,
            ])],
        ]);

        $provider->update(['status' => $validated['status']]);

        AuditLogger::log(
            $request->user(),
            $validated['status'] === ProviderAccount::STATUS_SUSPENDED
                ? 'Suspended provider account'
                : 'Reinstated provider account',
            $provider,
            ['subject_label' => $provider->profile->name],
        );

        return back();
    }
}
