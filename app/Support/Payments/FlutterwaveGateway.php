<?php

namespace App\Support\Payments;

use App\Contracts\PaymentGateway;
use App\Models\Payment;
use Illuminate\Http\Client\Response;
use Illuminate\Support\Facades\Http;
use Illuminate\Support\Str;
use RuntimeException;

/**
 * Flutterwave driver. Credentials and webhook secret come from
 * config/payments.php (FLUTTERWAVE_SECRET_KEY / FLUTTERWAVE_WEBHOOK_SECRET)
 * — never hardcoded. Switching to/from this driver is config-only.
 */
class FlutterwaveGateway implements PaymentGateway
{
    /**
     * @param  array<string, mixed>  $config
     */
    public function __construct(private readonly array $config = []) {}

    public function generateReference(Payment $payment): string
    {
        return 'fw_'.Str::lower(Str::random(16));
    }

    public function initialize(Payment $payment, array $options = []): array
    {
        $response = $this->request('POST', '/payments', [
            'tx_ref' => $payment->gateway_reference,
            'amount' => (float) $payment->amount,
            'currency' => $payment->currency,
            'redirect_url' => $options['callback_url'] ?? config('payments.callback_url'),
            'customer' => [
                'email' => $payment->user->email,
                'name' => $payment->user->name,
            ],
            'meta' => [
                'payment_reference' => $payment->reference,
            ],
        ]);

        $link = $response->json('data.link');

        if (! is_string($link) || $link === '') {
            throw new RuntimeException('Flutterwave initialization failed: '.(string) $response->json('message'));
        }

        return [
            'reference' => (string) $payment->gateway_reference,
            'authorization_url' => $link,
        ];
    }

    public function verify(Payment $payment): array
    {
        $response = $this->request('GET', '/transactions/verify/by-reference?tx_ref='.urlencode((string) $payment->gateway_reference));
        $data = $response->json('data');

        $status = match ($data['status'] ?? null) {
            'successful' => 'paid',
            'failed' => 'failed',
            default => 'pending',
        };

        return [
            'status' => $status,
            'gateway_transaction_id' => isset($data['id']) ? (string) $data['id'] : null,
            'amount' => isset($data['amount']) ? (float) $data['amount'] : null,
            'currency' => $data['currency'] ?? null,
        ];
    }

    public function refund(Payment $payment, ?float $amount = null, ?string $reason = null): array
    {
        $transactionId = $payment->gateway_transaction_id;

        if ($transactionId === null || $transactionId === '') {
            $verified = $this->verify($payment);
            $transactionId = $verified['gateway_transaction_id'];
        }

        if ($transactionId === null || $transactionId === '') {
            throw new RuntimeException('Flutterwave refund requires a gateway transaction id.');
        }

        $payload = $amount !== null ? ['amount' => $amount] : [];
        $response = $this->request('POST', '/transactions/'.$transactionId.'/refund', $payload);

        return [
            'status' => $response->successful() ? 'processing' : 'failed',
            'reference' => $response->json('data.reference') !== null
                ? (string) $response->json('data.reference')
                : null,
        ];
    }

    public function verifyWebhookSignature(string $payload, ?string $signature): bool
    {
        if ($signature === null || $signature === '') {
            return false;
        }

        $secret = (string) ($this->config['webhook_secret'] ?? $this->config['secret_key'] ?? '');

        if ($secret === '') {
            return false;
        }

        return hash_equals($secret, $signature);
    }

    public function signatureHeaderName(): string
    {
        return 'verif-hash';
    }

    public function webhookReference(array $payload): ?string
    {
        $reference = $payload['data']['tx_ref'] ?? $payload['tx_ref'] ?? null;

        return is_string($reference) ? $reference : null;
    }

    /**
     * @param  array<string, mixed>  $data
     */
    private function request(string $method, string $path, array $data = []): Response
    {
        $secret = (string) ($this->config['secret_key'] ?? '');

        if ($secret === '') {
            throw new RuntimeException('Flutterwave secret key is not configured (FLUTTERWAVE_SECRET_KEY).');
        }

        $request = Http::withToken($secret)->acceptJson();

        return $method === 'GET'
            ? $request->get('https://api.flutterwave.com/v3'.$path)
            : $request->post('https://api.flutterwave.com/v3'.$path, $data);
    }
}
