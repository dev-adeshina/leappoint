<?php

namespace App\Http\Controllers\Provider;

use App\Http\Controllers\Controller;
use App\Models\CaseMilestone;
use App\Models\CaseNote;
use App\Models\ProviderAccount;
use App\Models\ServiceOrder;
use App\Models\WorkflowTemplate;
use App\Notifications\CaseUpdateSent;
use App\Support\Attachments\AttachmentService;
use App\Support\MarketplacePresenter;
use App\Support\PaginationPresenter;
use Illuminate\Foundation\Auth\Access\AuthorizesRequests;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Notification;
use Illuminate\Support\Str;
use Illuminate\Validation\Rule;
use Inertia\Inertia;
use Inertia\Response;

class OrderController extends Controller
{
    use AuthorizesRequests;

    /**
     * Orders for every approved provider account the user belongs to.
     */
    public function index(Request $request): Response
    {
        $orderPage = ServiceOrder::query()
            ->with([
                'customer',
                'providerAccount.profile',
                'serviceListing',
                'milestones.history.changer',
                'milestones.attachments',
                'payments',
            ])
            ->whereIn('provider_account_id', $this->accountIdsFor($request))
            ->orderByDesc('created_at')
            ->paginate(20);

        return Inertia::render('provider/orders', [
            'orders' => $orderPage->getCollection()
                ->map(fn (ServiceOrder $order) => MarketplacePresenter::order($order, includeMilestones: true))
                ->all(),
            'pagination' => PaginationPresenter::meta($orderPage),
        ]);
    }

    /**
     * Provider case workspace: all milestones (incl. internal), customer
     * updates and internal notes as separate feeds.
     */
    public function show(ServiceOrder $order): Response
    {
        $this->authorize('view', $order);

        $order->load([
            'customer',
            'providerAccount.profile',
            'providerAccount.owner',
            'serviceListing',
            'milestones.history.changer',
            'milestones.attachments',
            'notes.author',
            'payments',
        ]);

        return Inertia::render('provider/order-detail', [
            'order' => MarketplacePresenter::order($order, includeMilestones: true),
            'customerUpdates' => $order->notes
                ->where('visibility', CaseNote::VISIBILITY_CUSTOMER)
                ->map(fn (CaseNote $note) => MarketplacePresenter::note($note))
                ->values()
                ->all(),
            'internalNotes' => $order->notes
                ->where('visibility', CaseNote::VISIBILITY_INTERNAL)
                ->map(fn (CaseNote $note) => MarketplacePresenter::note($note))
                ->values()
                ->all(),
            'workflowTemplates' => WorkflowTemplate::query()
                ->withCount('milestones')
                ->where('provider_account_id', $order->provider_account_id)
                ->where('status', 'active')
                ->orderBy('name')
                ->get()
                ->map(fn (WorkflowTemplate $template) => [
                    'id' => (string) $template->id,
                    'name' => $template->name.' ('.$template->milestones_count.' steps)',
                ])
                ->all(),
        ]);
    }

    /**
     * Update a case milestone's state, recording history.
     */
    public function updateMilestone(Request $request, CaseMilestone $milestone): RedirectResponse
    {
        $validated = $request->validate([
            'state' => ['required', Rule::in([
                CaseMilestone::STATE_NOT_STARTED,
                CaseMilestone::STATE_IN_PROGRESS,
                CaseMilestone::STATE_WAITING_FOR_YOU,
                CaseMilestone::STATE_WAITING_EXTERNAL,
                CaseMilestone::STATE_COMPLETED,
                CaseMilestone::STATE_SKIPPED,
                CaseMilestone::STATE_BLOCKED,
            ])],
        ]);

        $this->authorize('update', $milestone);

        DB::transaction(function () use ($request, $milestone, $validated): void {
            $oldState = $milestone->state;

            $milestone->update([
                'state' => $validated['state'],
                'customer_action_required' => $validated['state'] === CaseMilestone::STATE_COMPLETED
                    ? null
                    : $milestone->customer_action_required,
            ]);

            $milestone->history()->create([
                'old_state' => $oldState,
                'new_state' => $validated['state'],
                'changed_by' => $request->user()->id,
            ]);
        });

        return back();
    }

    /**
     * Attach a file to a case milestone (visible to the customer).
     */
    public function storeMilestoneAttachment(Request $request, CaseMilestone $milestone): RedirectResponse
    {
        $this->authorize('update', $milestone);

        $validated = $request->validate([
            'attachment' => ['required', ...AttachmentService::validationRules()],
        ]);

        app(AttachmentService::class)->store(
            $request->file('attachment'),
            $milestone,
            $request->user(),
        );

        return back();
    }

    /**
     * Send a customer-visible update. With "action required" ticked, the
     * current milestone moves to waiting-for-you with this text.
     */
    public function storeCustomerUpdate(Request $request, ServiceOrder $order): RedirectResponse
    {
        $validated = $request->validate([
            'customerUpdate' => ['required', 'string', 'min:3', 'max:2000'],
            'actionRequired' => ['nullable', 'boolean'],
        ]);

        $this->authorize('update', $order);

        DB::transaction(function () use ($request, $order, $validated): void {
            $order->notes()->create([
                'author_user_id' => $request->user()->id,
                'body' => $validated['customerUpdate'],
                'visibility' => CaseNote::VISIBILITY_CUSTOMER,
            ]);

            if (! empty($validated['actionRequired'])) {
                $milestone = $order->milestones()
                    ->where('state', CaseMilestone::STATE_IN_PROGRESS)
                    ->orderBy('sequence')
                    ->first();

                if ($milestone !== null) {
                    $milestone->update([
                        'state' => CaseMilestone::STATE_WAITING_FOR_YOU,
                        'customer_action_required' => $validated['customerUpdate'],
                    ]);

                    $milestone->history()->create([
                        'old_state' => CaseMilestone::STATE_IN_PROGRESS,
                        'new_state' => CaseMilestone::STATE_WAITING_FOR_YOU,
                        'changed_by' => $request->user()->id,
                        'note' => 'Customer action requested via case update.',
                    ]);
                }
            }
        });

        Notification::send($order->customer, new CaseUpdateSent(
            'Case update',
            Str::limit($validated['customerUpdate'], 100),
            '/customer/orders/'.$order->id,
        ));

        return back();
    }

    /**
     * Add an internal note — never visible to the customer.
     */
    public function storeInternalNote(Request $request, ServiceOrder $order): RedirectResponse
    {
        $validated = $request->validate([
            'internalNote' => ['required', 'string', 'min:3', 'max:2000'],
        ]);

        $this->authorize('update', $order);

        $order->notes()->create([
            'author_user_id' => $request->user()->id,
            'body' => $validated['internalNote'],
            'visibility' => CaseNote::VISIBILITY_INTERNAL,
        ]);

        return back();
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
