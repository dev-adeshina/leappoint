<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Models\PayoutRecord;
use App\Models\ProviderAccount;
use App\Models\ProviderProfile;
use App\Support\AuditLogger;
use App\Support\Currencies;
use App\Support\MarketplacePresenter;
use App\Support\PaginationPresenter;
use App\Support\Payments\PayoutService;
use Illuminate\Foundation\Auth\Access\AuthorizesRequests;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Validation\Rule;
use Inertia\Inertia;
use Inertia\Response;

class PayoutController extends Controller
{
    use AuthorizesRequests;

    /**
     * Per-provider/per-currency available balances plus payout history.
     */
    public function index(Request $request, PayoutService $payouts): Response
    {
        $accounts = ProviderAccount::query()
            ->with('profile')
            ->where('status', ProviderAccount::STATUS_APPROVED)
            ->orderBy('id')
            ->get();

        $balances = $accounts
            ->flatMap(fn (ProviderAccount $account): array => collect($payouts->balancesFor($account))
                ->map(fn (array $row): array => [
                    'providerAccountId' => (string) $account->id,
                    'providerName' => $this->providerName($account),
                    ...$row,
                ])
                ->reject(fn (array $row): bool => $row['gross'] == 0.0 && $row['paidOut'] == 0.0 && $row['pending'] == 0.0)
                ->values()
                ->all())
            ->values()
            ->all();

        $payoutPage = PayoutRecord::query()
            ->with('providerAccount.profile')
            ->latest('id')
            ->paginate(20);

        return Inertia::render('admin/payouts', [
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
            'currencies' => Currencies::supported(),
            'defaultCurrency' => Currencies::defaultCode(),
        ]);
    }

    /**
     * Create a pending payout against a provider's available balance.
     */
    public function store(Request $request, PayoutService $payouts): RedirectResponse
    {
        $this->authorize('create', PayoutRecord::class);

        if ($request->filled('currency')) {
            $request->merge(['currency' => strtoupper((string) $request->input('currency'))]);
        }

        $validated = $request->validate([
            'providerAccountId' => ['required', 'integer', Rule::exists('provider_accounts', 'id')],
            'amount' => ['required', 'numeric', 'min:0.01'],
            'currency' => ['required', Currencies::rule()],
            'gatewayReference' => ['nullable', 'string', 'max:255'],
        ]);

        $account = ProviderAccount::query()->findOrFail((int) $validated['providerAccountId']);

        $payout = $payouts->createPayout(
            $account,
            (float) $validated['amount'],
            $validated['currency'],
            'manual',
            $validated['gatewayReference'] ?? null,
        );

        AuditLogger::log($request->user(), 'Created provider payout', $payout, [
            'subject_label' => $this->providerName($account),
            'amount' => $payout->amount.' '.$payout->currency,
        ]);

        return back()->with('success', 'Payout created (pending).');
    }

    /**
     * Mark a pending payout paid (with gateway/bank reference) or failed.
     */
    public function updateStatus(Request $request, PayoutRecord $payout, PayoutService $payouts): RedirectResponse
    {
        $this->authorize('update', $payout);

        $validated = $request->validate([
            'status' => ['required', Rule::in([PayoutRecord::STATUS_PAID, PayoutRecord::STATUS_FAILED])],
            'gatewayReference' => ['nullable', 'string', 'max:255'],
        ]);

        if ($validated['status'] === PayoutRecord::STATUS_PAID) {
            $payouts->markPaid($payout, $validated['gatewayReference'] ?? null);
            $action = 'Marked provider payout paid';
        } else {
            $payouts->markFailed($payout);
            $action = 'Marked provider payout failed';
        }

        AuditLogger::log($request->user(), $action, $payout, [
            'subject_label' => $payout->providerAccount !== null
                ? $this->providerName($payout->providerAccount)
                : 'Provider #'.$payout->provider_account_id,
            'amount' => $payout->amount.' '.$payout->currency,
        ]);

        return back()->with('success', 'Payout updated.');
    }

    private function providerName(ProviderAccount $account): string
    {
        $name = ProviderProfile::query()
            ->where('provider_account_id', $account->id)
            ->value('name');

        return is_string($name) && $name !== '' ? $name : 'Provider #'.$account->id;
    }
}
