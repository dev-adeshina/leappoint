<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Models\Review;
use App\Support\AuditLogger;
use App\Support\MarketplacePresenter;
use App\Support\PaginationPresenter;
use Illuminate\Foundation\Auth\Access\AuthorizesRequests;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Validation\Rule;
use Inertia\Inertia;
use Inertia\Response;

class ReviewController extends Controller
{
    use AuthorizesRequests;

    /**
     * Moderation queue for customer reviews.
     */
    public function index(Request $request): Response
    {
        $query = $request->query('q', '');
        $status = $request->query('status', Review::STATUS_PENDING);

        $reviewPage = Review::query()
            ->with(['user', 'providerAccount.profile', 'reviewable'])
            ->when($status !== '', fn ($builder) => $builder->where('status', $status))
            ->when($query !== '', fn ($builder) => $builder->where(function ($inner) use ($query) {
                $inner->where('content', 'like', "%{$query}%")
                    ->orWhereHas('user', fn ($user) => $user->where('name', 'like', "%{$query}%"))
                    ->orWhereHas('providerAccount.profile', fn ($profile) => $profile->where('name', 'like', "%{$query}%"));
            }))
            ->latest()
            ->paginate(20);

        return Inertia::render('admin/reviews', [
            'reviews' => $reviewPage->getCollection()
                ->map(fn (Review $review) => MarketplacePresenter::review($review))
                ->all(),
            'pagination' => PaginationPresenter::meta($reviewPage),
            'filters' => ['q' => $query, 'status' => $status],
            'counts' => [
                'pending' => Review::query()->where('status', Review::STATUS_PENDING)->count(),
                'published' => Review::query()->where('status', Review::STATUS_PUBLISHED)->count(),
                'rejected' => Review::query()->where('status', Review::STATUS_REJECTED)->count(),
            ],
        ]);
    }

    /**
     * Publish or reject a review.
     */
    public function updateStatus(Request $request, Review $review): RedirectResponse
    {
        $this->authorize('moderate', Review::class);

        $validated = $request->validate([
            'status' => ['required', Rule::in([
                Review::STATUS_PENDING,
                Review::STATUS_PUBLISHED,
                Review::STATUS_REJECTED,
            ])],
        ]);

        $review->update(['status' => $validated['status']]);

        AuditLogger::log($request->user(), "Review marked {$validated['status']}", $review, [
            'subject_label' => 'Review #'.$review->id,
            'rating' => $review->rating,
        ]);

        return back()->with('success', 'Review status updated.');
    }
}
