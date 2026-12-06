<?php

namespace App\Http\Controllers\Provider;

use App\Http\Controllers\Controller;
use App\Models\PayoutRecord;
use App\Models\ProviderAccount;
use App\Models\ProviderProfile;
use App\Support\MarketplacePresenter;
use App\Support\PaginationPresenter;
use App\Support\Payments\PayoutService;
use App\Support\ProviderAccountResolver;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;

/**
 * Read-only payout balances and history for the provider's accounts.
 */
class PayoutController extends Controller
{
    public function index(Request $request, PayoutService $payouts): Response
    {
        $accountIds = ProviderAccountResolver::approvedAccountIdsFor($request->user());

        $accounts = ProviderAccount::query()
            ->with('profile')
            ->whereIn('id', $accountIds)
            ->orderBy('id')
            ->get();

        $balances = $accounts
            ->flatMap(fn (ProviderAccount $account): array => collect($payouts->balancesFor($account))
                ->map(fn (array $row): array => [
                    'providerAccountId' => (string) $account->id,
                    ...$row,
                ])
                ->all())
            ->values()
            ->all();

        $payoutPage = PayoutRecord::query()
            ->with('providerAccount.profile')
            ->whereIn('provider_account_id', $accountIds)
            ->latest('id')
            ->paginate(20);

        return Inertia::render('provider/payouts', [
            'balances' => $balances,
            'payouts' => $payoutPage->getCollection()
                ->map(fn (PayoutRecord $payout) => MarketplacePresenter::payout($payout))
                ->all(),
            'pagination' => PaginationPresenter::meta($payoutPage),
            'providerAccounts' => $accounts
                ->map(fn (ProviderAccount $account): array => [
                    'id' => (string) $account->id,
                    'name' => $this->providerName($account),
                ])
                ->all(),
        ]);
    }

    private function providerName(ProviderAccount $account): string
    {
        $name = ProviderProfile::query()
            ->where('provider_account_id', $account->id)
            ->value('name');

        return is_string($name) && $name !== '' ? $name : 'Provider #'.$account->id;
    }
}
