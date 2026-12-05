<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Models\Payment;
use App\Support\AuditLogger;
use App\Support\MarketplacePresenter;
use App\Support\Payments\PaymentService;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;
use RuntimeException;

class PaymentController extends Controller
{
    public function index(): Response
    {
        $payments = Payment::query()
            ->with(['user', 'payable'])
            ->latest('id')
            ->take(100)
            ->get();

        return Inertia::render('admin/payments', [
            'payments' => $payments
                ->map(fn (Payment $payment) => MarketplacePresenter::payment($payment))
                ->all(),
        ]);
    }

    /**
     * Issue a full refund through the payment's own gateway driver.
     */
    public function refund(Request $request, Payment $payment, PaymentService $payments): RedirectResponse
    {
        $validated = $request->validate([
            'reason' => ['nullable', 'string', 'max:255'],
        ]);

        abort_unless($payment->status === Payment::STATUS_PAID, 422, 'Only paid payments can be refunded.');

        try {
            $refund = $payments->refund($payment, null, $validated['reason'] ?? null);
        } catch (RuntimeException) {
            return back()->withErrors(['payment' => 'The gateway could not process this refund right now.']);
        }

        AuditLogger::log($request->user(), 'Issued refund', $refund, [
            'subject_label' => $payment->reference,
            'gateway' => $payment->gateway,
        ]);

        return back();
    }
}
