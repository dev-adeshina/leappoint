<?php

namespace App\Http\Controllers\Customer;

use App\Http\Controllers\Controller;
use App\Models\Appointment;
use App\Models\CaseMilestone;
use App\Models\ServiceOrder;
use App\Support\MarketplacePresenter;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Inertia\Inertia;
use Inertia\Response;

class DashboardController extends Controller
{
    public function index(Request $request): Response
    {
        $user = $request->user();

        // Stats are aggregates; only the recent board (latest 20) is loaded.
        $activeOrder = ServiceOrder::query()
            ->with([
                'customer',
                'providerAccount.profile',
                'providerAccount.owner',
                'serviceListing',
                'milestones.history.changer',
                'milestones.attachments',
                'payments',
            ])
            ->where('customer_user_id', $user->id)
            ->whereIn('status', [
                ServiceOrder::STATUS_WAITING_FOR_CUSTOMER,
                ServiceOrder::STATUS_IN_PROGRESS,
            ])
            ->latest()
            ->first();

        $orders = ServiceOrder::query()
            ->with([
                'customer',
                'providerAccount.profile',
                'providerAccount.owner',
                'serviceListing',
                'milestones.history.changer',
                'milestones.attachments',
                'payments',
            ])
            ->where('customer_user_id', $user->id)
            ->latest()
            ->limit(20)
            ->get();

        $activeOrder ??= $orders->first();

        $upcomingAppointments = Appointment::query()
            ->with(['consultationType', 'providerAccount.profile', 'customer', 'payments'])
            ->where('customer_user_id', $user->id)
            ->upcoming()
            ->orderBy('starts_at')
            ->take(5)
            ->get();

        $unreadMessages = DB::table('messages')
            ->join('conversation_participants', 'conversation_participants.conversation_id', '=', 'messages.conversation_id')
            ->where('conversation_participants.user_id', $user->id)
            ->where('messages.sender_user_id', '!=', $user->id)
            ->where(function ($query): void {
                $query->whereNull('conversation_participants.last_read_at')
                    ->orWhereColumn('messages.created_at', '>', 'conversation_participants.last_read_at');
            })
            ->count();

        $actionNeeded = CaseMilestone::query()
            ->customerVisible()
            ->whereHas('serviceOrder', fn ($query) => $query->where('customer_user_id', $user->id))
            ->where('state', CaseMilestone::STATE_WAITING_FOR_YOU)
            ->count();

        return Inertia::render('customer/overview', [
            'stats' => [
                'activeServices' => ServiceOrder::query()
                    ->where('customer_user_id', $user->id)
                    ->whereNotIn('status', [
                        ServiceOrder::STATUS_COMPLETED,
                        ServiceOrder::STATUS_CANCELLED,
                    ])
                    ->count(),
                'actionNeeded' => $actionNeeded,
                'upcomingAppointments' => Appointment::query()
                    ->where('customer_user_id', $user->id)
                    ->upcoming()
                    ->count(),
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
