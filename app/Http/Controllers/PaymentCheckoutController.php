<?php

namespace App\Http\Controllers;

use App\Models\Payment;
use App\Support\Payments\PaymentService;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Log;
use RuntimeException;

class PaymentCheckoutController extends Controller
{
    /**
     * Send the payer to their gateway checkout for an existing payment:
     * reuse the stored authorization URL, or initialize now.
     */
    public function checkout(Request $request, Payment $payment, PaymentService $payments): RedirectResponse
    {
        abort_unless($payment->user_id === $request->user()->id || $request->user()->isAdmin(), 403);

        if ($payment->status === Payment::STATUS_PAID || $payment->status === Payment::STATUS_REFUNDED) {
            return redirect($this->payableUrl($payment));
        }

        // A failed attempt's gateway reference can't be charged again
        // (references are single-use), so start a fresh payment instead.
        if ($payment->status === Payment::STATUS_FAILED) {
            $payment = $payments->createPayment(
                $payment->user,
                $payment->payable,
                $payment->amount,
                $payment->currency,
            );
        }

        if ($payment->authorization_url === null || $payment->authorization_url === '') {
            try {
                $payments->initialize($payment);
            } catch (RuntimeException $e) {
                Log::warning('Payment gateway initialization failed', [
                    'payment_reference' => $payment->reference,
                    'gateway' => $payment->gateway,
                    'user_id' => $request->user()?->id,
                    'error' => $e->getMessage(),
                ]);

                return redirect($this->payableUrl($payment))
                    ->withErrors(['payment' => 'Payment gateway is unavailable right now. Please try again shortly.']);
            }
            $payment->refresh();
        }

        $authorizationUrl = $payment->authorization_url;

        if ($authorizationUrl === null || $authorizationUrl === '') {
            return redirect($this->payableUrl($payment))
                ->withErrors(['payment' => 'Payment gateway is unavailable right now. Please try again shortly.']);
        }

        return redirect($authorizationUrl);
    }

    private function payableUrl(Payment $payment): string
    {
        return $payment->payableUrl();
    }
}
