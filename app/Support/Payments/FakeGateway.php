<?php

namespace App\Support\Payments;

use App\Contracts\PaymentGateway;
use App\Models\Payment;
use Illuminate\Support\Str;

/**
 * Deterministic in-process gateway for local development and tests.
 * References ending in "-failed" verify as failed; everything else succeeds.
 */
class FakeGateway implements PaymentGateway
{
    /**
     * @param  array<string, mixed>  $config
     */
    public function __construct(private readonly array $config = []) {}

    public function generateReference(Payment $payment): string
    {
        return 'fake_'.$payment->id.'_'.Str::lower(Str::random(8));
    }

    public function initialize(Payment $payment, array $options = []): array
    {
        $callback = $options['callback_url'] ?? url('/payments/callback');
        $separator = str_contains((string) $callback, '?') ? '&' : '?';

        return [
            'reference' => $payment->gateway_reference,
            'authorization_url' => $callback.$separator.'reference='.$payment->gateway_reference,
        ];
    }

    public function verify(Payment $payment): array
    {
        $failed = str_ends_with((string) $payment->gateway_reference, '-failed');

        return [
            'status' => $failed ? 'failed' : 'paid',
            'gateway_transaction_id' => $failed ? null : 'fake-tx-'.$payment->id,
            'amount' => (float) $payment->amount,
            'currency' => $payment->currency,
        ];
    }

    public function refund(Payment $payment, ?float $amount = null, ?string $reason = null): array
    {
        return [
            'status' => 'completed',
            'reference' => 'REF-fake-'.$payment->id,
        ];
    }

    public function verifyWebhookSignature(string $payload, ?string $signature): bool
    {
        if ($signature === null || $signature === '') {
            return false;
        }

        $secret = (string) ($this->config['secret'] ?? 'fake-webhook-secret');

        return hash_equals(hash_hmac('sha256', $payload, $secret), $signature);
    }

    public function signatureHeaderName(): string
    {
        return 'x-fake-signature';
    }

    public function webhookReference(array $payload): ?string
    {
        $reference = $payload['reference'] ?? $payload['data']['reference'] ?? null;

        return is_string($reference) ? $reference : null;
    }
}
