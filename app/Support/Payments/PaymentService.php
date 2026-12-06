<?php

namespace App\Support\Payments;

use App\Contracts\PaymentGateway;
use App\Models\Appointment;
use App\Models\CaseMilestone;
use App\Models\CommissionRecord;
use App\Models\Payment;
use App\Models\Refund;
use App\Models\ServiceOrder;
use App\Models\User;
use App\Notifications\PaymentStatusChanged;
use App\Support\AuditLogger;
use App\Support\Currencies;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Notification;
use Illuminate\Support\Str;
use RuntimeException;

/**
 * Provider-agnostic payment operations. Business logic only ever talks
 * to this service (and the PaymentGateway contract) — never to a
 * concrete gateway — so providers can be swapped by configuration.
 */
class PaymentService
{
    public function __construct(private readonly PaymentGatewayManager $gateways) {}

    public function driver(?string $name = null): PaymentGateway
    {
        return $this->gateways->driver($name);
    }

    /**
     * Create a pending payment against a payable model (order/appointment/…)
     * using the currently configured gateway.
     */
    public function createPayment(User $user, Model $payable, float|string $amount, ?string $currency = null): Payment
    {
        $gateway = $this->gateways->getDefaultDriver();

        $payment = Payment::query()->create([
            'reference' => 'PAY-'.Str::ulid(),
            'gateway' => $gateway,
            'user_id' => $user->id,
            'payable_type' => $payable->getMorphClass(),
            'payable_id' => $payable->getKey(),
            'amount' => $amount,
            'currency' => Currencies::normalize($currency),
            'status' => Payment::STATUS_PENDING,
        ]);

        $payment->update([
            'gateway_reference' => $this->driver($gateway)->generateReference($payment),
        ]);

        return $payment->fresh();
    }

    /**
     * Initialize checkout with the payment's gateway.
     *
     * @param  array<string, mixed>  $options
     * @return array{reference: string, authorization_url: string}
     */
    public function initialize(Payment $payment, array $options = []): array
    {
        $options['callback_url'] ??= config('payments.callback_url') ?: route('payments.callback');

        $result = $this->driver($payment->gateway)->initialize($payment, $options);

        $payment->update(['authorization_url' => $result['authorization_url']]);

        return $result;
    }

    /**
     * Verify with the gateway and apply the outcome idempotently.
     * A successful verification records exactly one commission entry.
     */
    public function verify(Payment $payment): Payment
    {
        $result = $this->driver($payment->gateway)->verify($payment);

        $confirmed = false;
        $failed = false;

        $verified = DB::transaction(function () use ($payment, $result, &$confirmed, &$failed): Payment {
            $locked = Payment::query()->whereKey($payment->id)->lockForUpdate()->firstOrFail();

            if ($locked->status === Payment::STATUS_PAID || $locked->status === Payment::STATUS_REFUNDED) {
                return $locked;
            }

            if ($result['status'] === 'paid') {
                if (! $this->gatewayResultMatches($locked, $result)) {
                    throw new RuntimeException('Gateway reported an amount or currency that does not match this payment.');
                }

                $locked->update([
                    'status' => Payment::STATUS_PAID,
                    'paid_at' => now(),
                    'gateway_transaction_id' => $result['gateway_transaction_id'] ?? $locked->gateway_transaction_id,
                ]);

                $this->recordCommission($locked);
                $this->applyPaidSideEffects($locked);
                $confirmed = true;

                AuditLogger::log($locked->user, 'Payment confirmed', $locked, [
                    'subject_label' => $locked->reference,
                    'gateway' => $locked->gateway,
                ]);
            } elseif ($result['status'] === 'failed' && $locked->status === Payment::STATUS_PENDING) {
                $locked->update(['status' => Payment::STATUS_FAILED]);
                $failed = true;
            }

            return $locked->fresh();
        });

        if ($confirmed) {
            Notification::send($verified->user, new PaymentStatusChanged(
                'Payment received',
                "{$verified->reference} was confirmed by {$verified->gateway}.",
                $verified->payableUrl(),
            ));
        }

        if ($failed) {
            Notification::send($verified->user, new PaymentStatusChanged(
                'Payment failed',
                "{$verified->reference} could not be completed. No money has been taken; you can try again.",
                $verified->payableUrl(),
            ));
        }

        return $verified;
    }

    /**
     * Refund a paid payment (full amount when $amount is null).
     */
    public function refund(Payment $payment, ?float $amount = null, ?string $reason = null): Refund
    {
        if ($payment->status !== Payment::STATUS_PAID) {
            throw new PaymentException('Only a paid payment can be refunded.');
        }

        if ($payment->refunds()->whereIn('status', [Refund::STATUS_PROCESSING, Refund::STATUS_COMPLETED])->exists()) {
            throw new PaymentException('This payment already has a refund in progress.');
        }

        if ($amount !== null && ($amount <= 0 || $amount > (float) $payment->amount)) {
            throw new PaymentException('The refund amount must be between zero and the payment amount.');
        }

        $result = $this->driver($payment->gateway)->refund($payment, $amount, $reason);

        $fullyRefunded = false;

        $refund = DB::transaction(function () use ($payment, $amount, $reason, $result, &$fullyRefunded): Refund {
            $refundAmount = $amount ?? (float) $payment->amount;

            $refund = Refund::query()->create([
                'payment_id' => $payment->id,
                'gateway_refund_reference' => $result['reference'],
                'amount' => $refundAmount,
                'currency' => $payment->currency,
                'status' => $result['status'],
                'reason' => $reason,
            ]);

            // refund() already guards that only paid payments reach here.
            if ($result['status'] === Refund::STATUS_COMPLETED
                && (float) $refundAmount >= (float) $payment->amount) {
                $payment->update(['status' => Payment::STATUS_REFUNDED]);

                $commission = $payment->commissionRecord;

                if ($commission !== null && $commission->status === CommissionRecord::STATUS_RECORDED) {
                    $commission->update(['status' => CommissionRecord::STATUS_REVERSED]);
                }

                $this->applyRefundedSideEffects($payment->fresh());
                $fullyRefunded = true;
            }

            return $refund;
        });

        if ($fullyRefunded) {
            Notification::send($payment->user, new PaymentStatusChanged(
                'Refund issued',
                "{$payment->reference} was refunded in full.",
                $payment->payableUrl(),
            ));
        }

        return $refund;
    }

    /**
     * Handle a provider webhook: signature first, then authoritative
     * server-side verification (payload status alone is never trusted).
     *
     * @param  array<string, mixed>  $payload
     */
    public function handleWebhook(string $gateway, string $rawPayload, ?string $signature, array $payload): Payment
    {
        $driver = $this->driver($gateway);

        if (! $driver->verifyWebhookSignature($rawPayload, $signature)) {
            throw new InvalidWebhookSignatureException('Invalid payment webhook signature.');
        }

        $reference = $driver->webhookReference($payload);

        if ($reference === null || $reference === '') {
            throw new RuntimeException('Payment webhook payload is missing a reference.');
        }

        $payment = Payment::query()
            ->where('gateway', $gateway)
            ->where('gateway_reference', $reference)
            ->firstOrFail();

        return $this->verify($payment);
    }

    private function recordCommission(Payment $payment): void
    {
        $rate = (float) config('payments.commission_rate', 0.10);

        if ($rate <= 0) {
            return;
        }

        $payable = $payment->payable;

        $payment->commissionRecord()->firstOrCreate([], [
            'service_order_id' => $payable instanceof ServiceOrder ? $payable->id : null,
            'provider_account_id' => $payable instanceof ServiceOrder || $payable instanceof Appointment
                ? $payable->provider_account_id
                : null,
            'rate' => $rate,
            'amount' => round(((float) $payment->amount) * $rate, 2),
            'currency' => $payment->currency,
            'status' => 'recorded',
        ]);
    }

    /**
     * Advance the payable when its payment is confirmed:
     * held appointments become confirmed; awaiting-payment orders start.
     */
    private function applyPaidSideEffects(Payment $payment): void
    {
        $payable = $payment->payable;

        if ($payable instanceof Appointment && $payable->status === Appointment::STATUS_AWAITING_PAYMENT) {
            $status = $payable->consultationType->auto_confirm
                ? Appointment::STATUS_CONFIRMED
                : Appointment::STATUS_REQUESTED;

            $payable->update(['status' => $status]);
            $payable->statusHistory()->create([
                'status' => $status,
                'changed_by' => $payment->user_id,
                'note' => $status === Appointment::STATUS_CONFIRMED
                    ? 'Confirmed after successful payment.'
                    : 'Payment received; awaiting provider confirmation.',
            ]);
        }

        if ($payable instanceof ServiceOrder && $payable->status === ServiceOrder::STATUS_AWAITING_PAYMENT) {
            $payable->update(['status' => ServiceOrder::STATUS_IN_PROGRESS]);

            $firstMilestone = $payable->milestones()
                ->where('state', CaseMilestone::STATE_NOT_STARTED)
                ->orderBy('sequence')
                ->first();

            if ($firstMilestone !== null) {
                $firstMilestone->update(['state' => CaseMilestone::STATE_IN_PROGRESS]);
                $firstMilestone->history()->create([
                    'old_state' => CaseMilestone::STATE_NOT_STARTED,
                    'new_state' => CaseMilestone::STATE_IN_PROGRESS,
                    'changed_by' => $payment->user_id,
                    'note' => 'Started after payment confirmed.',
                ]);
            }
        }
    }

    private function applyRefundedSideEffects(Payment $payment): void
    {
        $payable = $payment->payable;

        if ($payable instanceof Appointment && in_array($payable->status, [
            Appointment::STATUS_CONFIRMED,
            Appointment::STATUS_REQUESTED,
            Appointment::STATUS_AWAITING_PAYMENT,
        ], true)) {
            $payable->update(['status' => Appointment::STATUS_CANCELLED]);
            $payable->statusHistory()->create([
                'status' => Appointment::STATUS_CANCELLED,
                'changed_by' => $payment->user_id,
                'note' => 'Cancelled after full refund.',
            ]);
        }

        if ($payable instanceof ServiceOrder && in_array($payable->status, [
            ServiceOrder::STATUS_IN_PROGRESS,
            ServiceOrder::STATUS_AWAITING_PAYMENT,
        ], true)) {
            $payable->update(['status' => ServiceOrder::STATUS_CANCELLED]);
            $payable->statusHistory()->create([
                'status' => ServiceOrder::STATUS_CANCELLED,
                'changed_by' => $payment->user_id,
                'note' => 'Cancelled after full refund.',
            ]);
        }
    }

    /**
     * @param  array{status: string, gateway_transaction_id: string|null, amount: float|null, currency: string|null}  $result
     */
    private function gatewayResultMatches(Payment $payment, array $result): bool
    {
        if ($result['amount'] !== null && abs((float) $result['amount'] - (float) $payment->amount) > 0.01) {
            return false;
        }

        return $result['currency'] === null
            || strtoupper((string) $result['currency']) === strtoupper((string) $payment->currency);
    }
}
