<?php

namespace App\Http\Controllers;

use App\Models\Appointment;
use App\Models\Payment;
use App\Models\ServiceOrder;
use App\Support\Payments\PaymentService;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use RuntimeException;

class PaymentCallbackController extends Controller
{
    /**
     * Post-checkout return: verify server-side with the gateway, then
     * send the payer back to the payable's page. Success is never taken
     * from the redirect alone.
     */
    public function handle(Request $request, PaymentService $payments): RedirectResponse
    {
        $reference = $request->query('reference') ?? $request->query('tx_ref');

        $payment = is_string($reference)
            ? Payment::query()->where('gateway_reference', $reference)->first()
            : null;

        $verificationFailed = false;

        if ($payment !== null) {
            try {
                $payments->verify($payment);
            } catch (RuntimeException $exception) {
                // The webhook will retry verification; never fail the redirect page.
                report($exception);
                $verificationFailed = true;
            }
        }

        $target = match (true) {
            $payment?->payable instanceof ServiceOrder => '/customer/orders/'.$payment->payable->id,
            $payment?->payable instanceof Appointment => '/customer/appointments',
            default => '/customer',
        };

        $redirect = redirect($target);

        return $verificationFailed
            ? $redirect->withErrors(['payment' => 'We could not verify this payment yet. It will update automatically once the gateway confirms it.'])
            : $redirect;
    }
}
