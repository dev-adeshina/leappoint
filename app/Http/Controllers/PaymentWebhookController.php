<?php

namespace App\Http\Controllers;

use App\Support\Payments\InvalidWebhookSignatureException;
use App\Support\Payments\PaymentService;
use Illuminate\Database\Eloquent\ModelNotFoundException;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use InvalidArgumentException;

class PaymentWebhookController extends Controller
{
    /**
     * Provider webhook endpoint: POST /webhooks/payments/{gateway}
     * The {gateway} segment selects the driver for signature/verify —
     * switching providers never changes this endpoint's contract.
     */
    public function handle(Request $request, string $gateway, PaymentService $payments): JsonResponse
    {
        try {
            $driver = $payments->driver($gateway);
        } catch (InvalidArgumentException) {
            abort(404, 'Unknown payment gateway.');
        }

        $signature = $request->header($driver->signatureHeaderName());
        $payload = json_decode($request->getContent(), true);

        if (! is_array($payload)) {
            abort(400, 'Invalid webhook payload.');
        }

        try {
            $payment = $payments->handleWebhook($gateway, $request->getContent(), $signature, $payload);
        } catch (ModelNotFoundException) {
            abort(404, 'Payment not found for webhook reference.');
        } catch (InvalidWebhookSignatureException) {
            abort(401, 'Invalid webhook signature.');
        }

        return response()->json([
            'status' => 'received',
            'payment_reference' => $payment->reference,
            'payment_status' => $payment->status,
        ]);
    }
}
