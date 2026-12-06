<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Models\ServiceListing;
use App\Support\AuditLogger;
use App\Support\MarketplacePresenter;
use App\Support\PaginationPresenter;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Validation\Rule;
use Inertia\Inertia;
use Inertia\Response;

class ListingController extends Controller
{
    public function index(Request $request): Response
    {
        $query = $request->query('q', '');

        $listingPage = ServiceListing::query()
            ->with(['category', 'providerAccount.profile'])
            ->when($query !== '', fn ($builder) => $builder->where(function ($inner) use ($query) {
                $inner->where('name', 'like', "%{$query}%")
                    ->orWhereHas('providerAccount.profile', fn ($profile) => $profile->where('name', 'like', "%{$query}%"));
            }))
            ->orderBy('name')
            ->paginate(20);

        return Inertia::render('admin/listings', [
            'listings' => $listingPage->getCollection()
                ->map(fn (ServiceListing $listing) => MarketplacePresenter::listing($listing))
                ->all(),
            'pagination' => PaginationPresenter::meta($listingPage),
            'query' => $query,
        ]);
    }

    public function updateStatus(Request $request, ServiceListing $listing): RedirectResponse
    {
        $validated = $request->validate([
            'status' => ['required', Rule::in([
                ServiceListing::STATUS_PUBLISHED,
                ServiceListing::STATUS_SUSPENDED,
            ])],
        ]);

        $listing->update(['status' => $validated['status']]);

        AuditLogger::log(
            $request->user(),
            $validated['status'] === ServiceListing::STATUS_SUSPENDED ? 'Suspended service listing' : 'Published service listing',
            $listing,
            ['subject_label' => $listing->name],
        );

        return back();
    }
}
