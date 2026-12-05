<?php

namespace App\Http\Controllers\Provider;

use App\Http\Controllers\Controller;
use App\Models\Appointment;
use App\Models\Conversation;
use App\Models\Inquiry;
use App\Models\ServiceOrder;
use App\Support\MarketplacePresenter;
use App\Support\ProviderAccountResolver;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;

class DashboardController extends Controller
{
    public function index(Request $request): Response
    {
        $accountIds = ProviderAccountResolver::approvedAccountIdsFor($request->user());

        $inquiries = Inquiry::query()
            ->with(['customer', 'providerAccount.profile', 'serviceListing'])
            ->whereIn('provider_account_id', $accountIds)
            ->orderByDesc('created_at')
            ->get();

        $orders = ServiceOrder::query()
            ->whereIn('provider_account_id', $accountIds)
            ->get();

        $upcomingAppointments = Appointment::query()
            ->with(['consultationType', 'providerAccount.profile', 'customer', 'payments'])
            ->whereIn('provider_account_id', $accountIds)
            ->upcoming()
            ->orderBy('starts_at')
            ->take(5)
            ->get();

        $unreadMessages = Conversation::query()
            ->whereHas('participants', fn ($query) => $query->where('user_id', $request->user()->id))
            ->get()
            ->sum(fn (Conversation $conversation) => $conversation->unreadCountFor($request->user()));

        return Inertia::render('provider/overview', [
            'stats' => [
                'newInquiries' => $inquiries->whereIn('status', [
                    Inquiry::STATUS_NEW,
                    Inquiry::STATUS_AWAITING_PROVIDER,
                ])->count(),
                'ordersNeedingAction' => $orders->whereIn('status', [
                    ServiceOrder::STATUS_IN_PROGRESS,
                    ServiceOrder::STATUS_WAITING_FOR_CUSTOMER,
                    ServiceOrder::STATUS_QUOTE_SENT,
                ])->count(),
                'upcomingAppointments' => $upcomingAppointments->count(),
                'unreadMessages' => $unreadMessages,
            ],
            'inquiries' => $inquiries->take(5)
                ->map(fn (Inquiry $inquiry) => MarketplacePresenter::inquiry($inquiry))
                ->values()
                ->all(),
            'upcomingAppointments' => $upcomingAppointments
                ->map(fn (Appointment $appointment) => MarketplacePresenter::appointment($appointment))
                ->all(),
        ]);
    }
}
