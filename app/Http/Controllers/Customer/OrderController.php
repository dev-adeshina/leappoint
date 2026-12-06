<?php

namespace App\Http\Controllers\Customer;

use App\Http\Controllers\Controller;
use App\Models\CaseMilestone;
use App\Models\Inquiry;
use App\Models\ServiceOrder;
use App\Support\MarketplacePresenter;
use App\Support\PaginationPresenter;
use Illuminate\Foundation\Auth\Access\AuthorizesRequests;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;

class OrderController extends Controller
{
    use AuthorizesRequests;

    /**
     * The signed-in customer's own service orders.
     */
    public function index(Request $request): Response
    {
        $orderPage = ServiceOrder::query()
            ->with([
                'customer',
                'providerAccount.profile',
                'serviceListing',
                'milestones.history.changer', 'milestones.attachments',
                'payments',
            ])
            ->where('customer_user_id', $request->user()->id)
            ->orderByDesc('created_at')
            ->paginate(20);

        $inquiryPage = Inquiry::query()
            ->with(['customer', 'providerAccount.profile', 'serviceListing', 'quotes'])
            ->where('customer_user_id', $request->user()->id)
            ->orderByDesc('created_at')
            ->paginate(20, ['*'], 'inquiries_page');

        $inquiries = $inquiryPage->getCollection()
            ->map(function (Inquiry $inquiry) {
                $quote = $inquiry->quotes->last();

                return [
                    ...MarketplacePresenter::inquiry($inquiry),
                    'quoteStatus' => $quote?->status,
                ];
            })
            ->values()
            ->all();

        return Inertia::render('customer/orders', [
            'orders' => $orderPage->getCollection()
                ->map(fn (ServiceOrder $order) => MarketplacePresenter::order($order, includeMilestones: true, customerVisibleOnly: true))
                ->all(),
            'inquiries' => $inquiries,
            'pagination' => PaginationPresenter::meta($orderPage),
        ]);
    }

    /**
     * One of the customer's orders with customer-visible milestones and
     * notes only — internal items are filtered at the query level.
     */
    public function show(Request $request, ServiceOrder $order): Response
    {
        $this->authorize('view', $order);

        $order->load([
            'customer',
            'providerAccount.profile',
            'providerAccount.owner',
            'serviceListing',
            'milestones.history.changer', 'milestones.attachments',
            'notes.author',
            'payments',
            'reviews.user',
            'reviews.providerAccount.profile',
        ]);

        $visibleMilestones = $order->milestones
            ->where('visibility', CaseMilestone::VISIBILITY_CUSTOMER)
            ->values();

        $order->setRelation('milestones', $visibleMilestones);

        $review = $order->reviews->first();

        return Inertia::render('customer/order-detail', [
            'order' => MarketplacePresenter::order($order, includeMilestones: true, customerVisibleOnly: true),
            'notes' => $order->notes
                ->where('visibility', CaseMilestone::VISIBILITY_CUSTOMER)
                ->map(fn ($note) => MarketplacePresenter::note($note))
                ->values()
                ->all(),
            'canReview' => $order->status === ServiceOrder::STATUS_COMPLETED && $review === null,
            'review' => $review !== null ? MarketplacePresenter::review($review) : null,
        ]);
    }
}
