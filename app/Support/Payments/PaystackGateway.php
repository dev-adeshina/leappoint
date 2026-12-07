<?php

namespace App\Support\Payments;

use App\Contracts\PaymentGateway;
use App\Models\Payment;
use Illuminate\Http\Client\Response;
use Illuminate\Support\Facades\Http;
use Illuminate\Support\Str;
use RuntimeException;

/**
 * Paystack driver. Credentials and base URL come from
 * config/payments.php (PAYSTACK_SECRET_KEY) — never hardcoded.
 */
class PaystackGateway implements PaymentGateway
{
    /**
     * @param  array<string, mixed>  $config
     */
    public function __construct(private readonly array $config = []) {}

    public function generateReference(Payment $payment): string
    {
        return 'paystack_'.Str::lower(Str::random(16));
    }

    public function initialize(Payment $payment, array $options = []): array
    {
        $response = $this->request('POST', '/transaction/initialize', [
            'email' => $payment->user->email,
            'amount' => (int) round(((float) $payment->amount) * 100),
            'currency' => $payment->currency,
            'reference' => $payment->gateway_reference,
            'callback_url' => $options['callback_url'] ?? config('payments.callback_url'),
            'metadata' => [
                'payment_reference' => $payment->reference,
            ],
        ]);

        $data = $response->json('data');

        if (! is_array($data) || empty($data['authorization_url'])) {
            $message = (string) ($response->json('message') ?? '');

            throw new RuntimeException(
                'Paystack initialization failed (HTTP '.$response->status().')'
                .($message !== '' ? ': '.$message : '.')
            );
        }

        return [
            'reference' => (string) $payment->gateway_reference,
            'authorization_url' => (string) $data['authorization_url'],
        ];
    }

    public function verify(Payment $payment): array
    {
        $response = $this->request('GET', '/transaction/verify/'.$payment->gateway_reference);
        $data = $response->json('data');

        $status = match ($data['status'] ?? null) {
            'success' => 'paid',
            'failed', 'abandoned' => 'failed',
            default => 'pending',
        };

        return [
            'status' => $status,
            'gateway_transaction_id' => isset($data['id']) ? (string) $data['id'] : null,
            'amount' => isset($data['amount']) ? ((float) $data['amount']) / 100 : null,
            'currency' => $data['currency'] ?? null,
        ];
    }

    public function refund(Payment $payment, ?float $amount = null, ?string $reason = null): array
    {
        $payload = [
            'transaction' => $payment->gateway_transaction_id ?? $payment->gateway_reference,
        ];

        if ($amount !== null) {
            $payload['amount'] = (int) round($amount * 100);
        }

        if ($reason !== null) {
            $payload['reason'] = $reason;
        }

        $response = $this->request('POST', '/refund', $payload);
        $data = $response->json('data');

        return [
            'status' => $response->successful() ? 'processing' : 'failed',
            'reference' => is_array($data) && isset($data['reference']) ? (string) $data['reference'] : null,
        ];
    }

    public function verifyWebhookSignature(string $payload, ?string $signature): bool
    {
        if ($signature === null || $signature === '') {
            return false;
        }

        $secret = (string) ($this->config['secret_key'] ?? '');

        if ($secret === '') {
            return false;
        }

        return hash_equals(hash_hmac('sha512', $payload, $secret), $signature);
    }

    public function signatureHeaderName(): string
    {
        return 'x-paystack-signature';
    }

    public function webhookReference(array $payload): ?string
    {
        $reference = $payload['data']['reference'] ?? $payload['reference'] ?? null;

        return is_string($reference) ? $reference : null;
    }

    /**
     * @param  array<string, mixed>  $data
     */
    private function request(string $method, string $path, array $data = []): Response
    {
        $secret = (string) ($this->config['secret_key'] ?? '');

        if ($secret === '') {
            throw new RuntimeException('Paystack secret key is not configured (PAYSTACK_SECRET_KEY).');
        }

        $request = Http::withToken($secret)->acceptJson();

        return $method === 'GET'
            ? $request->get('https://api.paystack.co'.$path)
            : $request->post('https://api.paystack.co'.$path, $data);
    }
}
