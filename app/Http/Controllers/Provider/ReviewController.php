<?php

namespace App\Http\Controllers\Provider;

use App\Http\Controllers\Controller;
use App\Models\ProviderAccount;
use App\Models\Review;
use App\Support\AuditLogger;
use App\Support\MarketplacePresenter;
use App\Support\PaginationPresenter;
use Illuminate\Foundation\Auth\Access\AuthorizesRequests;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;

class ReviewController extends Controller
{
    use AuthorizesRequests;

    /**
     * Reviews left for every provider account the signed-in user belongs to.
     */
    public function index(Request $request): Response
    {
        $accountIds = $this->accountIdsFor($request);

        $reviewPage = Review::query()
            ->with(['user', 'providerAccount.profile', 'reviewable'])
            ->whereIn('provider_account_id', $accountIds)
            ->latest()
            ->paginate(20);

        $publishedReviews = Review::query()
            ->whereIn('provider_account_id', $accountIds)
            ->where('status', Review::STATUS_PUBLISHED)
            ->get(['rating']);

        return Inertia::render('provider/reviews', [
            'reviews' => $reviewPage->getCollection()
                ->map(fn (Review $review) => MarketplacePresenter::review($review))
                ->all(),
            'pagination' => PaginationPresenter::meta($reviewPage),
            'summary' => MarketplacePresenter::reviewSummary($publishedReviews),
        ]);
    }

    /**
     * Post the provider's single public response to a review.
     */
    public function respond(Request $request, Review $review): RedirectResponse
    {
        $this->authorize('respond', $review);

        $validated = $request->validate([
            'response' => ['required', 'string', 'min:3', 'max:2000'],
        ]);

        $review->update([
            'provider_response' => $validated['response'],
            'responded_at' => now(),
        ]);

        AuditLogger::log($request->user(), 'Responded to review', $review, [
            'subject_label' => 'Review #'.$review->id,
        ]);

        return back()->with('success', 'Your response has been published.');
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
