<?php

namespace App\Http\Controllers;

use App\Models\Conversation;
use App\Models\Review;
use App\Models\SupportCase;
use App\Models\SupportReply;
use App\Support\MarketplacePresenter;
use App\Support\PaginationPresenter;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Validation\Rule;
use Inertia\Inertia;
use Inertia\Response;

/**
 * Customer/provider support centre. Admins answer from the admin workspace.
 */
class SupportController extends Controller
{
    /**
     * The user's own support cases, plus a form to open a new one.
     */
    public function index(Request $request): Response
    {
        $user = $request->user();

        $relatedConversation = null;

        if ($request->filled('relatedConversation')) {
            $relatedConversation = Conversation::query()
                ->whereKey($request->integer('relatedConversation'))
                ->whereHas('participants', fn ($query) => $query->where('user_id', $user->id))
                ->first();
        }

        $relatedReview = null;

        if ($request->filled('relatedReview')) {
            $relatedReview = Review::query()
                ->published()
                ->whereKey($request->integer('relatedReview'))
                ->first();
        }

        $casePage = SupportCase::query()
            ->with(['opener', 'related'])
            ->withCount('replies')
            ->where('opened_by_user_id', $user->id)
            ->latest()
            ->paginate(20);

        return Inertia::render($this->viewPrefix($request).'/support', [
            'cases' => $casePage->getCollection()
                ->map(fn (SupportCase $case) => [
                    ...MarketplacePresenter::supportCase($case),
                    'repliesCount' => $case->replies_count,
                ])
                ->all(),
            'pagination' => PaginationPresenter::meta($casePage),
            'relatedConversation' => $relatedConversation !== null
                ? [
                    'id' => (string) $relatedConversation->id,
                    'label' => 'Conversation #'.$relatedConversation->id,
                ]
                : null,
            'relatedReview' => $relatedReview !== null
                ? [
                    'id' => (string) $relatedReview->id,
                    'label' => 'Review #'.$relatedReview->id,
                ]
                : null,
        ]);
    }

    /**
     * Open a support case, optionally about a conversation the user takes
     * part in.
     */
    public function store(Request $request): RedirectResponse
    {
        $user = $request->user();

        $validated = $request->validate([
            'subject' => ['required', 'string', 'max:255'],
            'description' => ['required', 'string', 'max:5000'],
            'relatedConversationId' => ['nullable', 'integer', Rule::exists('conversations', 'id')],
            'relatedReviewId' => ['nullable', 'integer', Rule::exists('reviews', 'id')],
        ]);

        $related = null;

        if (! empty($validated['relatedReviewId'])) {
            $related = Review::query()
                ->published()
                ->whereKey((int) $validated['relatedReviewId'])
                ->firstOrFail();
        } elseif (! empty($validated['relatedConversationId'])) {
            $related = Conversation::query()
                ->whereKey((int) $validated['relatedConversationId'])
                ->whereHas('participants', fn ($query) => $query->where('user_id', $user->id))
                ->firstOrFail();
        }

        do {
            $reference = 'SUP-2026-'.random_int(1000, 9999);
        } while (SupportCase::query()->where('reference', $reference)->exists());

        $case = SupportCase::query()->create([
            'reference' => $reference,
            'opened_by_user_id' => $user->id,
            'subject' => $validated['subject'],
            'description' => $validated['description'],
            'related_type' => $related?->getMorphClass(),
            'related_id' => $related?->getKey(),
            'status' => SupportCase::STATUS_OPEN,
        ]);

        return redirect($this->prefix($request).'/support/'.$case->id);
    }

    /**
     * One of the user's support cases with its reply thread.
     */
    public function show(Request $request, SupportCase $case): Response
    {
        abort_unless($case->opened_by_user_id === $request->user()->id, 403);

        $case->load(['opener', 'related', 'replies.author']);

        return Inertia::render($this->viewPrefix($request).'/support-thread', [
            'supportCase' => [
                ...MarketplacePresenter::supportCase($case),
                'replies' => $case->replies
                    ->map(fn (SupportReply $reply) => [
                        'id' => (string) $reply->id,
                        'authorName' => $reply->author->name,
                        'isStaff' => $reply->author->isAdmin(),
                        'body' => $reply->body,
                        'createdAtLabel' => $reply->created_at?->format('j M Y, H:i') ?? '',
                    ])
                    ->values()
                    ->all(),
            ],
        ]);
    }

    /**
     * Add a reply to the user's own support case.
     */
    public function reply(Request $request, SupportCase $case): RedirectResponse
    {
        abort_unless($case->opened_by_user_id === $request->user()->id, 403);

        $validated = $request->validate([
            'body' => ['required', 'string', 'min:3', 'max:5000'],
        ]);

        $case->replies()->create([
            'author_user_id' => $request->user()->id,
            'body' => $validated['body'],
        ]);

        if ($case->status === SupportCase::STATUS_RESOLVED) {
            $case->update(['status' => SupportCase::STATUS_OPEN]);
        }

        return back();
    }

    private function viewPrefix(Request $request): string
    {
        return $request->routeIs('provider.*') ? 'provider' : 'customer';
    }

    private function prefix(Request $request): string
    {
        return $request->routeIs('provider.*') ? '/provider' : '/customer';
    }
}
