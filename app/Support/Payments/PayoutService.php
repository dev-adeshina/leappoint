<?php

namespace App\Support\Payments;

use App\Models\Appointment;
use App\Models\CommissionRecord;
use App\Models\Payment;
use App\Models\PayoutRecord;
use App\Models\ProviderAccount;
use App\Models\ServiceOrder;
use App\Support\Currencies;
use Illuminate\Support\Facades\DB;
use Illuminate\Validation\ValidationException;

/**
 * Provider payout balances and lifecycle.
 *
 * Earnings per currency = succeeded payments for the provider's
 * orders/appointments − recorded commission (refunded payments are no
 * longer "paid" and their commissions are reversed, so neither side
 * counts). Available balance additionally deducts payouts already
 * paid out and amounts reserved by pending payouts, so the same money
 * cannot be paid twice. Currencies never offset each other.
 */
class PayoutService
{
    /**
     * Per-currency balance rows for one provider account.
     *
     * @return array<int, array{currency: string, gross: float, commission: float, paidOut: float, pending: float, available: float}>
     */
    public function balancesFor(ProviderAccount $account): array
    {
        $gross = Payment::query()
            ->where('status', Payment::STATUS_PAID)
            ->whereHasMorph(
                'payable',
                [ServiceOrder::class, Appointment::class],
                fn ($query) => $query->where('provider_account_id', $account->id),
            )
            ->selectRaw('currency, SUM(amount) as total')
            ->groupBy('currency')
            ->pluck('total', 'currency');

        $commission = CommissionRecord::query()
            ->where('provider_account_id', $account->id)
            ->where('status', CommissionRecord::STATUS_RECORDED)
            ->selectRaw('currency, SUM(amount) as total')
            ->groupBy('currency')
            ->pluck('total', 'currency');

        $paidOut = PayoutRecord::query()
            ->where('provider_account_id', $account->id)
            ->where('status', PayoutRecord::STATUS_PAID)
            ->selectRaw('currency, SUM(amount) as total')
            ->groupBy('currency')
            ->pluck('total', 'currency');

        $pending = PayoutRecord::query()
            ->where('provider_account_id', $account->id)
            ->where('status', PayoutRecord::STATUS_PENDING)
            ->selectRaw('currency, SUM(amount) as total')
            ->groupBy('currency')
            ->pluck('total', 'currency');

        $currencies = $gross->keys()
            ->merge($commission->keys())
            ->merge($paidOut->keys())
            ->merge($pending->keys())
            ->unique()
            ->sort()
            ->values();

        return $currencies
            ->map(fn (string $currency): array => $this->row(
                $currency,
                (float) ($gross[$currency] ?? 0),
                (float) ($commission[$currency] ?? 0),
                (float) ($paidOut[$currency] ?? 0),
                (float) ($pending[$currency] ?? 0),
            ))
            ->all();
    }

    public function availableFor(ProviderAccount $account, string $currency): float
    {
        $currency = Currencies::normalize($currency);

        foreach ($this->balancesFor($account) as $row) {
            if ($row['currency'] === $currency) {
                return $row['available'];
            }
        }

        return 0.0;
    }

    /**
     * @throws ValidationException when the amount exceeds the available balance
     */
    public function createPayout(
        ProviderAccount $account,
        float $amount,
        string $currency,
        ?string $gateway = null,
        ?string $gatewayReference = null,
    ): PayoutRecord {
        $currency = Currencies::normalize($currency);
        $amount = round($amount, 2);

        return DB::transaction(function () use ($account, $amount, $currency, $gateway, $gatewayReference): PayoutRecord {
            // Serialise payout creation per provider so concurrent
            // requests cannot both spend the same balance.
            ProviderAccount::query()->whereKey($account->id)->lockForUpdate()->firstOrFail();

            $available = $this->availableFor($account, $currency);

            if ($amount <= 0 || $amount > $available + 0.001) {
                throw ValidationException::withMessages([
                    'amount' => 'Amount exceeds the available balance of '
                        .number_format($available, 2).' '.$currency.' for this provider.',
                ]);
            }

            return PayoutRecord::query()->create([
                'provider_account_id' => $account->id,
                'amount' => $amount,
                'currency' => $currency,
                'status' => PayoutRecord::STATUS_PENDING,
                'gateway' => $gateway,
                'gateway_reference' => $gatewayReference,
            ]);
        });
    }

    /**
     * @throws ValidationException when the payout is not pending
     */
    public function markPaid(PayoutRecord $payout, ?string $gatewayReference = null): PayoutRecord
    {
        $this->ensurePending($payout);

        $payout->update([
            'status' => PayoutRecord::STATUS_PAID,
            'paid_at' => now(),
            'gateway' => $payout->gateway ?? 'manual',
            'gateway_reference' => $gatewayReference ?? $payout->gateway_reference,
        ]);

        return $payout;
    }

    /**
     * @throws ValidationException when the payout is not pending
     */
    public function markFailed(PayoutRecord $payout): PayoutRecord
    {
        $this->ensurePending($payout);

        $payout->update(['status' => PayoutRecord::STATUS_FAILED]);

        return $payout;
    }

    /**
     * @return array{currency: string, gross: float, commission: float, paidOut: float, pending: float, available: float}
     */
    private function row(string $currency, float $gross, float $commission, float $paidOut, float $pending): array
    {
        return [
            'currency' => $currency,
            'gross' => round($gross, 2),
            'commission' => round($commission, 2),
            'paidOut' => round($paidOut, 2),
            'pending' => round($pending, 2),
            'available' => round($gross - $commission - $paidOut - $pending, 2),
        ];
    }

    private function ensurePending(PayoutRecord $payout): void
    {
        if ($payout->status !== PayoutRecord::STATUS_PENDING) {
            throw ValidationException::withMessages([
                'payout' => 'Only a pending payout can change status.',
            ]);
        }
    }
}
