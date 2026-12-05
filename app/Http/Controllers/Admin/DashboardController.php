<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Models\ProviderAccount;
use App\Models\ProviderApplication;
use App\Models\ServiceOrder;
use App\Models\SupportCase;
use App\Models\User;
use App\Models\WorkflowTemplate;
use App\Support\MarketplacePresenter;
use Inertia\Inertia;
use Inertia\Response;

class DashboardController extends Controller
{
    public function index(): Response
    {
        return Inertia::render('admin/overview', [
            'stats' => [
                'pendingApplications' => ProviderApplication::query()
                    ->where('status', ProviderApplication::STATUS_PENDING)
                    ->count(),
                'openSupportCases' => SupportCase::query()
                    ->whereIn('status', [SupportCase::STATUS_OPEN, SupportCase::STATUS_IN_PROGRESS])
                    ->count(),
                'approvedProviders' => ProviderAccount::query()
                    ->where('status', ProviderAccount::STATUS_APPROVED)
                    ->count(),
                'users' => User::query()->count(),
                'orders' => ServiceOrder::query()->count(),
                'workflowTemplates' => WorkflowTemplate::query()->count(),
            ],
            'pendingApplications' => ProviderApplication::query()
                ->where('status', ProviderApplication::STATUS_PENDING)
                ->orderBy('created_at')
                ->take(5)
                ->get()
                ->map(fn (ProviderApplication $application) => MarketplacePresenter::application($application))
                ->all(),
            'openSupportCases' => SupportCase::query()
                ->with(['opener'])
                ->whereIn('status', [SupportCase::STATUS_OPEN, SupportCase::STATUS_IN_PROGRESS])
                ->orderBy('created_at')
                ->take(5)
                ->get()
                ->map(fn (SupportCase $case) => MarketplacePresenter::supportCase($case))
                ->all(),
        ]);
    }
}
