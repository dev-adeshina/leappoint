<?php

namespace App\Http\Controllers\Provider;

use App\Http\Controllers\Controller;
use App\Models\ProviderAccount;
use App\Models\ServiceCategory;
use App\Models\ServiceListing;
use App\Support\Currencies;
use App\Support\MarketplacePresenter;
use App\Support\PaginationPresenter;
use App\Support\ProviderAccountResolver;
use Illuminate\Foundation\Auth\Access\AuthorizesRequests;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Validation\Rule;
use Inertia\Inertia;
use Inertia\Response;

class ServiceController extends Controller
{
    use AuthorizesRequests;

    /**
     * Profile + listings management for the user's first approved provider
     * account (preview uses that account), with listings across all of
     * the user's approved accounts.
     */
    public function index(Request $request): Response
    {
        $accountIds = ProviderAccountResolver::approvedAccountIdsFor($request->user());

        $account = ProviderAccount::query()
            ->with(['profile', 'owner'])
            ->whereIn('id', $accountIds)
            ->orderBy('id')
            ->first();

        abort_if($account === null, 404);

        $listingPage = ServiceListing::query()
            ->with(['category', 'providerAccount.profile'])
            ->whereIn('provider_account_id', $accountIds)
            ->orderBy('name')
            ->paginate(20);

        return Inertia::render('provider/services', [
            'provider' => MarketplacePresenter::provider($account),
            'listings' => $listingPage->getCollection()
                ->map(fn (ServiceListing $listing) => MarketplacePresenter::listing($listing))
                ->all(),
            'pagination' => PaginationPresenter::meta($listingPage),
            'categories' => ServiceCategory::query()
                ->where('status', 'active')
                ->orderBy('name')
                ->get(['id', 'name'])
                ->all(),
            'currencies' => Currencies::supported(),
            'defaultCurrency' => Currencies::defaultCode(),
            'providerAccounts' => ProviderAccount::query()
                ->with('profile')
                ->whereIn('id', $accountIds)
                ->get()
                ->map(fn (ProviderAccount $item) => [
                    'id' => (string) $item->id,
                    'name' => $item->profile->name,
                ])
                ->all(),
        ]);
    }

    public function updateProfile(Request $request, ProviderAccount $provider): RedirectResponse
    {
        $this->authorize('update', $provider);

        $validated = $request->validate([
            'name' => ['required', 'string', 'max:255'],
            'description' => ['nullable', 'string', 'max:2000'],
            'location' => ['nullable', 'string', 'max:255'],
            'hours' => ['nullable', 'string', 'max:255'],
            'destinations' => ['nullable', 'string', 'max:1000'],
            'languages' => ['nullable', 'string', 'max:255'],
        ]);

        $provider->profile()->updateOrCreate(
            ['provider_account_id' => $provider->id],
            [
                'name' => $validated['name'],
                'description' => $validated['description'] ?? null,
                'location' => $validated['location'] ?? null,
                'operating_hours' => $validated['hours'] ?? null,
                'destinations' => $this->splitList($validated['destinations'] ?? null),
                'languages' => $this->splitList($validated['languages'] ?? null),
                'is_public' => $provider->status === ProviderAccount::STATUS_APPROVED,
            ],
        );

        return back();
    }

    public function storeListing(Request $request): RedirectResponse
    {
        $this->normaliseCurrency($request);

        $validated = $request->validate([
            'providerAccountId' => ['required', Rule::in(ProviderAccountResolver::approvedAccountIdsFor($request->user()))],
            'name' => ['required', 'string', 'max:255'],
            'categoryId' => ['required', 'exists:service_categories,id'],
            'pricingMethod' => ['required', Rule::in([
                ServiceListing::PRICING_FIXED,
                ServiceListing::PRICING_QUOTE,
                ServiceListing::PRICING_BOTH,
            ])],
            'price' => ['nullable', 'numeric', 'min:0'],
            'currency' => ['nullable', Currencies::rule()],
            'estimatedDuration' => ['nullable', 'string', 'max:255'],
            'shortDescription' => ['nullable', 'string', 'max:2000'],
            'destinations' => ['nullable', 'string', 'max:1000'],
            'languages' => ['nullable', 'string', 'max:255'],
            'terms' => ['nullable', 'string', 'max:2000'],
        ]);

        $account = ProviderAccount::query()->findOrFail((int) $validated['providerAccountId']);
        $this->authorize('create', [ServiceListing::class, $account]);

        ServiceListing::query()->create([
            'provider_account_id' => $account->id,
            'service_category_id' => $validated['categoryId'],
            'name' => $validated['name'],
            'short_description' => $validated['shortDescription'] ?? '',
            'description' => $validated['shortDescription'] ?? null,
            'destinations' => $this->splitList($validated['destinations'] ?? null),
            'languages' => $this->splitList($validated['languages'] ?? null),
            'pricing_method' => $validated['pricingMethod'],
            'price' => $validated['pricingMethod'] === ServiceListing::PRICING_QUOTE ? null : ($validated['price'] ?? null),
            'currency' => Currencies::normalize($validated['currency'] ?? null),
            'estimated_duration' => $validated['estimatedDuration'] ?? null,
            'terms' => $validated['terms'] ?? null,
            'status' => ServiceListing::STATUS_PUBLISHED,
        ]);

        return back();
    }

    public function updateListing(Request $request, ServiceListing $listing): RedirectResponse
    {
        $this->authorize('update', $listing);
        $this->normaliseCurrency($request);

        $validated = $request->validate([
            'name' => ['required', 'string', 'max:255'],
            'categoryId' => ['required', 'exists:service_categories,id'],
            'pricingMethod' => ['required', Rule::in([
                ServiceListing::PRICING_FIXED,
                ServiceListing::PRICING_QUOTE,
                ServiceListing::PRICING_BOTH,
            ])],
            'price' => ['nullable', 'numeric', 'min:0'],
            'currency' => ['nullable', Currencies::rule()],
            'estimatedDuration' => ['nullable', 'string', 'max:255'],
            'shortDescription' => ['nullable', 'string', 'max:2000'],
            'destinations' => ['nullable', 'string', 'max:1000'],
            'languages' => ['nullable', 'string', 'max:255'],
            'terms' => ['nullable', 'string', 'max:2000'],
        ]);

        $listing->update([
            'name' => $validated['name'],
            'service_category_id' => $validated['categoryId'],
            'short_description' => $validated['shortDescription'] ?? '',
            'description' => $validated['shortDescription'] ?? null,
            'destinations' => $this->splitList($validated['destinations'] ?? null),
            'languages' => $this->splitList($validated['languages'] ?? null),
            'pricing_method' => $validated['pricingMethod'],
            'price' => $validated['pricingMethod'] === ServiceListing::PRICING_QUOTE ? null : ($validated['price'] ?? null),
            'currency' => Currencies::normalize($validated['currency'] ?? $listing->currency),
            'estimated_duration' => $validated['estimatedDuration'] ?? null,
            'terms' => $validated['terms'] ?? null,
        ]);

        return back();
    }

    private function normaliseCurrency(Request $request): void
    {
        if ($request->filled('currency')) {
            $request->merge(['currency' => strtoupper((string) $request->input('currency'))]);
        }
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
