<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Models\CommissionRecord;
use App\Support\Currencies;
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
            'totals' => $this->totalsByCurrency(),
        ]);
    }

    /**
     * Commission totals grouped by currency — amounts in different
     * currencies are never summed together.
     *
     * @return array<int, array{currency: string, recorded: float, reversed: float}>
     */
    private function totalsByCurrency(): array
    {
        $currencies = CommissionRecord::query()
            ->distinct()
            ->orderBy('currency')
            ->pluck('currency')
            ->merge([Currencies::defaultCode()])
            ->unique()
            ->values();

        return $currencies
            ->map(fn (string $currency): array => [
                'currency' => $currency,
                'recorded' => (float) CommissionRecord::query()
                    ->where('status', CommissionRecord::STATUS_RECORDED)
                    ->where('currency', $currency)
                    ->sum('amount'),
                'reversed' => (float) CommissionRecord::query()
                    ->where('status', CommissionRecord::STATUS_REVERSED)
                    ->where('currency', $currency)
                    ->sum('amount'),
            ])
            ->reject(fn (array $total): bool => $total['recorded'] == 0.0 && $total['reversed'] == 0.0)
            ->values()
            ->all();
    }
}
