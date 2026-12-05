<?php

namespace App\Contracts;

use App\Models\Payment;

interface PaymentGateway
{
    /**
     * Generate the unique reference sent to the gateway for a payment.
     */
    public function generateReference(Payment $payment): string;

    /**
     * Initialize a payment with the gateway.
     *
     * @param  array<string, mixed>  $options
     * @return array{reference: string, authorization_url: string}
     */
    public function initialize(Payment $payment, array $options = []): array;

    /**
     * Verify a payment with the gateway (authoritative status check).
     *
     * @return array{status: string, gateway_transaction_id: string|null, amount: float|null, currency: string|null}
     */
    public function verify(Payment $payment): array;

    /**
     * Refund a payment (full amount when $amount is null).
     *
     * @return array{status: string, reference: string|null}
     */
    public function refund(Payment $payment, ?float $amount = null, ?string $reason = null): array;

    /**
     * Verify a webhook signature against the raw request payload.
     */
    public function verifyWebhookSignature(string $payload, ?string $signature): bool;

    /**
     * The HTTP header name carrying this gateway's webhook signature.
     */
    public function signatureHeaderName(): string;

    /**
     * Extract the payment reference from a decoded webhook payload.
     *
     * @param  array<string, mixed>  $payload
     */
    public function webhookReference(array $payload): ?string;
}
