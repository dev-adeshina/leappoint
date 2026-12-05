<?php

namespace App\Http\Controllers\Customer;

use App\Http\Controllers\Controller;
use App\Models\Appointment;
use App\Models\CaseMilestone;
use App\Models\Conversation;
use App\Models\ServiceOrder;
use App\Support\MarketplacePresenter;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;

class DashboardController extends Controller
{
    public function index(Request $request): Response
    {
        $user = $request->user();

        $orders = ServiceOrder::query()
            ->with([
                'customer',
                'providerAccount.profile',
                'providerAccount.owner',
                'serviceListing',
                'milestones.history.changer',
                'payments',
            ])
            ->where('customer_user_id', $user->id)
            ->orderByDesc('created_at')
            ->get();

        $activeOrder = $orders->first(
            fn (ServiceOrder $order) => $order->status === ServiceOrder::STATUS_WAITING_FOR_CUSTOMER
                || $order->status === ServiceOrder::STATUS_IN_PROGRESS,
        ) ?? $orders->first();

        $upcomingAppointments = Appointment::query()
            ->with(['consultationType', 'providerAccount.profile', 'customer', 'payments'])
            ->where('customer_user_id', $user->id)
            ->upcoming()
            ->orderBy('starts_at')
            ->take(5)
            ->get();

        $unreadMessages = Conversation::query()
            ->whereHas('participants', fn ($query) => $query->where('user_id', $user->id))
            ->get()
            ->sum(fn (Conversation $conversation) => $conversation->unreadCountFor($user));

        $actionNeeded = CaseMilestone::query()
            ->customerVisible()
            ->whereIn('service_order_id', $orders->pluck('id'))
            ->where('state', CaseMilestone::STATE_WAITING_FOR_YOU)
            ->count();

        return Inertia::render('customer/overview', [
            'stats' => [
                'activeServices' => $orders->whereNotIn('status', [
                    ServiceOrder::STATUS_COMPLETED,
                    ServiceOrder::STATUS_CANCELLED,
                ])->count(),
                'actionNeeded' => $actionNeeded,
                'upcomingAppointments' => $upcomingAppointments->count(),
                'unreadMessages' => $unreadMessages,
            ],
            'activeOrder' => $activeOrder !== null
                ? MarketplacePresenter::order($activeOrder, includeMilestones: true, customerVisibleOnly: true)
                : null,
            'upcomingAppointments' => $upcomingAppointments
                ->map(fn (Appointment $appointment) => MarketplacePresenter::appointment($appointment))
                ->all(),
            'orders' => $orders
                ->map(fn (ServiceOrder $order) => MarketplacePresenter::order($order, includeMilestones: true, customerVisibleOnly: true))
                ->all(),
        ]);
    }
}
