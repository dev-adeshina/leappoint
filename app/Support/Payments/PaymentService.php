<?php

namespace App\Support\Payments;

use App\Contracts\PaymentGateway;
use App\Models\Appointment;
use App\Models\Payment;
use App\Models\Refund;
use App\Models\ServiceOrder;
use App\Models\User;
use App\Support\AuditLogger;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Support\Facades\DB;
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
    public function createPayment(User $user, Model $payable, float|string $amount, string $currency = 'GBP'): Payment
    {
        $gateway = $this->gateways->getDefaultDriver();

        $payment = Payment::query()->create([
            'reference' => 'PAY-'.Str::ulid(),
            'gateway' => $gateway,
            'user_id' => $user->id,
            'payable_type' => $payable->getMorphClass(),
            'payable_id' => $payable->getKey(),
            'amount' => $amount,
            'currency' => strtoupper($currency),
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

        return DB::transaction(function () use ($payment, $result): Payment {
            $locked = Payment::query()->whereKey($payment->id)->lockForUpdate()->firstOrFail();

            if ($locked->status === Payment::STATUS_PAID || $locked->status === Payment::STATUS_REFUNDED) {
                return $locked;
            }

            if ($result['status'] === 'paid') {
                $locked->update([
                    'status' => Payment::STATUS_PAID,
                    'paid_at' => now(),
                    'gateway_transaction_id' => $result['gateway_transaction_id'] ?? $locked->gateway_transaction_id,
                ]);

                $this->recordCommission($locked);

                AuditLogger::log($locked->user, 'Payment confirmed', $locked, [
                    'subject_label' => $locked->reference,
                    'gateway' => $locked->gateway,
                ]);
            } elseif ($result['status'] === 'failed' && $locked->status === Payment::STATUS_PENDING) {
                $locked->update(['status' => Payment::STATUS_FAILED]);
            }

            return $locked->fresh();
        });
    }

    /**
     * Refund a paid payment (full amount when $amount is null).
     */
    public function refund(Payment $payment, ?float $amount = null, ?string $reason = null): Refund
    {
        $result = $this->driver($payment->gateway)->refund($payment, $amount, $reason);

        return DB::transaction(function () use ($payment, $amount, $reason, $result): Refund {
            $refundAmount = $amount ?? (float) $payment->amount;

            $refund = Refund::query()->create([
                'payment_id' => $payment->id,
                'gateway_refund_reference' => $result['reference'],
                'amount' => $refundAmount,
                'currency' => $payment->currency,
                'status' => $result['status'],
                'reason' => $reason,
            ]);

            if ($result['status'] === Refund::STATUS_COMPLETED
                && (float) $refundAmount >= (float) $payment->amount
                && $payment->status === Payment::STATUS_PAID) {
                $payment->update(['status' => Payment::STATUS_REFUNDED]);
            }

            return $refund;
        });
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
            throw new RuntimeException('Invalid payment webhook signature.');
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
}
