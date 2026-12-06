<?php

namespace App\Http\Controllers;

use App\Models\ProviderAccount;
use App\Models\Review;
use App\Models\ServiceCategory;
use App\Models\ServiceListing;
use App\Support\MarketplacePresenter;
use App\Support\PaginationPresenter;
use Illuminate\Database\Eloquent\Builder;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;

class PublicController extends Controller
{
    public function home(): Response
    {
        $featured = ServiceListing::query()
            ->published()
            ->with(['category', 'providerAccount.profile'])
            ->orderBy('name')
            ->take(3)
            ->get();

        $providers = $this->approvedProvidersQuery()
            ->take(3)
            ->get();

        return Inertia::render('welcome', [
            'featuredServices' => $featured->map(fn (ServiceListing $listing) => MarketplacePresenter::listing($listing))->all(),
            'categories' => $this->categoriesWithCounts(),
            'providers' => $providers->map(fn (ProviderAccount $account) => [
                ...MarketplacePresenter::provider($account),
                'listingsCount' => $account->listings_count,
            ])->all(),
        ]);
    }

    public function services(Request $request): Response
    {
        $query = $request->query('q', '');
        $category = $request->query('category', '');
        $destination = $request->query('destination', '');
        $pricing = $request->query('pricing', 'all');
        $providerType = $request->query('providerType', '');
        $language = $request->query('language', '');
        $availability = $request->query('availability', '');

        $listingPage = ServiceListing::query()
            ->published()
            ->with(['category', 'providerAccount.profile'])
            ->when($query !== '', function ($builder) use ($query) {
                $builder->where(function ($inner) use ($query) {
                    $inner->where('name', 'like', "%{$query}%")
                        ->orWhere('short_description', 'like', "%{$query}%")
                        ->orWhereHas('providerAccount.profile', fn ($profile) => $profile->where('name', 'like', "%{$query}%"));
                });
            })
            ->when($category !== '', function ($builder) use ($category) {
                $builder->whereHas('category', fn ($cat) => $cat
                    ->where('name', $category)
                    ->orWhere('slug', $category));
            })
            ->when($destination !== '', function ($builder) use ($destination) {
                $builder->whereJsonContains('destinations', $destination);
            })
            ->when($pricing === 'fixed', fn ($builder) => $builder->whereNotNull('price'))
            ->when($pricing === 'quote', fn ($builder) => $builder->where('pricing_method', '!=', ServiceListing::PRICING_FIXED))
            ->when($providerType !== '', fn ($builder) => $builder->whereHas(
                'providerAccount',
                fn ($account) => $account->where('provider_type', $providerType),
            ))
            ->when($language !== '', fn ($builder) => $builder->whereJsonContains('languages', $language))
            ->when($availability === 'available', fn ($builder) => $builder->whereHas(
                'providerAccount.consultationTypes',
                fn ($consultation) => $consultation
                    ->where('status', 'active')
                    ->whereHas('availability', fn ($rule) => $rule->where('is_active', true)),
            ))
            ->orderBy('name')
            ->paginate(12);

        $listings = $listingPage->getCollection();

        return Inertia::render('public/services', [
            'services' => $listings->map(fn (ServiceListing $listing) => MarketplacePresenter::listing($listing))->all(),
            'pagination' => PaginationPresenter::meta($listingPage),
            'categories' => $this->categoriesWithCounts(),
            'destinations' => ServiceListing::query()
                ->published()
                ->pluck('destinations')
                ->flatten()
                ->filter()
                ->unique()
                ->sort()
                ->values()
                ->all(),
            'providerTypes' => ProviderAccount::query()
                ->whereHas('listings', fn ($builder) => $builder->published())
                ->distinct()
                ->orderBy('provider_type')
                ->pluck('provider_type')
                ->values()
                ->all(),
            'languages' => ServiceListing::query()
                ->published()
                ->pluck('languages')
                ->flatten()
                ->filter()
                ->unique()
                ->sort()
                ->values()
                ->all(),
            'filters' => [
                'q' => $query,
                'category' => $category,
                'destination' => $destination,
                'pricing' => $pricing,
                'providerType' => $providerType,
                'language' => $language,
                'availability' => $availability,
            ],
        ]);
    }

    public function serviceShow(ServiceListing $service): Response
    {
        abort_unless($service->status === ServiceListing::STATUS_PUBLISHED, 404);

        $service->load(['category', 'providerAccount.profile', 'providerAccount.consultationTypes']);

        return Inertia::render('public/service-detail', [
            'listing' => MarketplacePresenter::listing($service),
            'consultations' => $service->providerAccount->consultationTypes
                ->where('status', 'active')
                ->map(fn ($consultation) => MarketplacePresenter::consultation($consultation))
                ->values()
                ->all(),
        ]);
    }

    public function inquiryForm(ServiceListing $service): Response
    {
        abort_unless($service->status === ServiceListing::STATUS_PUBLISHED, 404);

        $service->load(['category', 'providerAccount.profile']);

        return Inertia::render('public/inquiry', [
            'listing' => MarketplacePresenter::listing($service),
        ]);
    }

    public function providers(Request $request): Response
    {
        $query = $request->query('q', '');

        $providerPage = $this->approvedProvidersQuery()
            ->when($query !== '', function ($builder) use ($query) {
                $builder->whereHas('profile', fn ($profile) => $profile
                    ->where('name', 'like', "%{$query}%")
                    ->orWhere('description', 'like', "%{$query}%")
                    ->orWhere('location', 'like', "%{$query}%"));
            })
            ->paginate(12);

        $providers = $providerPage->getCollection();

        return Inertia::render('public/providers', [
            'providers' => $providers->map(fn (ProviderAccount $account) => [
                ...MarketplacePresenter::provider($account),
                'listingsCount' => $account->listings_count,
            ])->all(),
            'pagination' => PaginationPresenter::meta($providerPage),
            'query' => $query,
        ]);
    }

    public function providerShow(ProviderAccount $provider): Response
    {
        $provider->load(['profile', 'consultationTypes']);

        abort_unless(
            $provider->status === ProviderAccount::STATUS_APPROVED
                && $provider->profile?->is_public === true,
            404,
        );

        $services = $provider->listings()
            ->published()
            ->with('category')
            ->orderBy('name')
            ->get();

        $reviews = Review::query()
            ->published()
            ->with(['user', 'reviewable'])
            ->where('provider_account_id', $provider->id)
            ->latest()
            ->take(20)
            ->get();

        return Inertia::render('public/provider-profile', [
            'provider' => MarketplacePresenter::provider($provider),
            'services' => $services->map(fn (ServiceListing $listing) => MarketplacePresenter::listing($listing))->all(),
            'consultations' => $provider->consultationTypes
                ->where('status', 'active')
                ->map(fn ($consultation) => MarketplacePresenter::consultation($consultation))
                ->values()
                ->all(),
            'reviews' => $reviews
                ->map(fn (Review $review) => MarketplacePresenter::review($review))
                ->values()
                ->all(),
            'reviewSummary' => MarketplacePresenter::reviewSummary($reviews),
        ]);
    }

    /**
     * Approved providers with a public profile, with published-listings counts.
     *
     * @return Builder<ProviderAccount>
     */
    private function approvedProvidersQuery(): Builder
    {
        return ProviderAccount::query()
            ->where('status', ProviderAccount::STATUS_APPROVED)
            ->whereHas('profile', fn ($profile) => $profile->where('is_public', true))
            ->with('profile')
            ->withCount(['listings' => fn ($query) => $query->where('status', ServiceListing::STATUS_PUBLISHED)])
            ->orderBy('id');
    }

    /**
     * @return array<int, array{id: int, name: string, description: string|null, count: int}>
     */
    private function categoriesWithCounts(): array
    {
        return ServiceCategory::query()
            ->where('status', 'active')
            ->withCount(['listings' => fn ($query) => $query->where('status', ServiceListing::STATUS_PUBLISHED)])
            ->orderBy('name')
            ->get()
            ->map(fn (ServiceCategory $category) => [
                'id' => $category->id,
                'name' => $category->name,
                'description' => $category->description,
                'count' => $category->listings_count,
            ])
            ->all();
    }
}
