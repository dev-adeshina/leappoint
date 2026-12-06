<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Models\Conversation;
use App\Models\ServiceOrder;
use App\Models\SupportCase;
use App\Support\AuditLogger;
use App\Support\MarketplacePresenter;
use App\Support\PaginationPresenter;
use Illuminate\Foundation\Auth\Access\AuthorizesRequests;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Validation\Rule;
use Inertia\Inertia;
use Inertia\Response;

class SupportController extends Controller
{
    use AuthorizesRequests;

    public function index(Request $request): Response
    {
        $query = $request->query('q', '');
        $status = $request->query('status', '');

        $casePage = SupportCase::query()
            ->with(['opener', 'related'])
            ->when($status !== '', fn ($builder) => $builder->where('status', $status))
            ->when($query !== '', fn ($builder) => $builder->where(function ($inner) use ($query) {
                $inner->where('subject', 'like', "%{$query}%")
                    ->orWhere('reference', 'like', "%{$query}%")
                    ->orWhereHas('opener', fn ($opener) => $opener->where('name', 'like', "%{$query}%"));
            }))
            ->orderByDesc('created_at')
            ->paginate(20);

        return Inertia::render('admin/support', [
            'cases' => $casePage->getCollection()
                ->map(fn (SupportCase $case) => MarketplacePresenter::supportCase($case))
                ->all(),
            'pagination' => PaginationPresenter::meta($casePage),
            'filters' => ['q' => $query, 'status' => $status],
        ]);
    }

    public function show(Request $request, SupportCase $case): Response
    {
        $this->authorize('view', $case);

        $case->load(['opener', 'related', 'replies.author']);

        $relatedOrder = $case->related instanceof ServiceOrder ? $case->related : null;
        $relatedConversation = $case->related instanceof Conversation ? $case->related : null;

        if ($relatedConversation !== null) {
            $relatedConversation->load(['participants.user', 'messages.sender']);

            // Reading a customer conversation is a sensitive action: record it.
            AuditLogger::log($request->user(), 'Viewed conversation for support', $case, [
                'subject_label' => $case->subject,
                'conversation_id' => $relatedConversation->id,
            ]);
        }

        return Inertia::render('admin/support-detail', [
            'supportCase' => MarketplacePresenter::supportCase($case),
            'replies' => $case->replies->map(fn ($reply) => [
                'id' => (string) $reply->id,
                'author' => $reply->author->name,
                'body' => $reply->body,
                'timeLabel' => $reply->created_at?->format('j M Y, H:i') ?? '',
            ])->values()->all(),
            'relatedOrder' => $relatedOrder !== null ? [
                'id' => (string) $relatedOrder->id,
                'orderNumber' => $relatedOrder->order_number,
                'serviceName' => $relatedOrder->serviceListing->name,
                'status' => $relatedOrder->status,
            ] : null,
            'relatedConversation' => $relatedConversation !== null ? [
                'id' => (string) $relatedConversation->id,
                'participants' => $relatedConversation->participants
                    ->map(fn ($participant) => $participant->user->name)
                    ->values()
                    ->all(),
                'messages' => $relatedConversation->messages
                    ->map(fn ($message) => [
                        'id' => (string) $message->id,
                        'senderName' => $message->sender->name,
                        'body' => $message->body,
                        'timeLabel' => $message->created_at?->format('j M Y, H:i') ?? '',
                    ])
                    ->values()
                    ->all(),
            ] : null,
        ]);
    }

    public function reply(Request $request, SupportCase $case): RedirectResponse
    {
        $this->authorize('reply', $case);

        $validated = $request->validate([
            'body' => ['required', 'string', 'min:3', 'max:2000'],
        ]);

        $case->replies()->create([
            'author_user_id' => $request->user()->id,
            'body' => $validated['body'],
        ]);

        if ($case->status === SupportCase::STATUS_OPEN) {
            $case->update(['status' => SupportCase::STATUS_IN_PROGRESS]);
        }

        AuditLogger::log($request->user(), 'Replied to support case', $case, [
            'subject_label' => $case->subject,
        ]);

        return back();
    }

    public function updateStatus(Request $request, SupportCase $case): RedirectResponse
    {
        $this->authorize('update', $case);

        $validated = $request->validate([
            'status' => ['required', Rule::in([
                SupportCase::STATUS_OPEN,
                SupportCase::STATUS_IN_PROGRESS,
                SupportCase::STATUS_RESOLVED,
            ])],
        ]);

        $case->update(['status' => $validated['status']]);

        AuditLogger::log($request->user(), "Support case marked {$validated['status']}", $case, [
            'subject_label' => $case->subject,
        ]);

        return back();
    }
}
