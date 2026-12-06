<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Models\CommissionRecord;
use App\Support\MarketplacePresenter;
use App\Support\PaginationPresenter;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;

class CommissionController extends Controller
{
    /**
     * Platform commission records, including reversed entries.
     */
    public function index(Request $request): Response
    {
        $status = $request->query('status', '');

        $commissionPage = CommissionRecord::query()
            ->with(['payment.user', 'serviceOrder.serviceListing', 'providerAccount.profile'])
            ->when($status !== '', fn ($builder) => $builder->where('status', $status))
            ->latest('id')
            ->paginate(50);

        return Inertia::render('admin/commissions', [
            'commissions' => $commissionPage->getCollection()
                ->map(fn (CommissionRecord $commission) => MarketplacePresenter::commission($commission))
                ->all(),
            'pagination' => PaginationPresenter::meta($commissionPage),
            'filters' => ['status' => $status],
            'totals' => [
                'recorded' => (float) CommissionRecord::query()
                    ->where('status', CommissionRecord::STATUS_RECORDED)
                    ->sum('amount'),
                'reversed' => (float) CommissionRecord::query()
                    ->where('status', CommissionRecord::STATUS_REVERSED)
                    ->sum('amount'),
            ],
        ]);
    }
}
