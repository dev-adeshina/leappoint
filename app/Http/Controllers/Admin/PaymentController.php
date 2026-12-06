<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Models\Appointment;
use App\Models\Payment;
use App\Models\ServiceOrder;
use App\Support\AuditLogger;
use App\Support\MarketplacePresenter;
use App\Support\PaginationPresenter;
use App\Support\Payments\PaymentException;
use App\Support\Payments\PaymentService;
use Illuminate\Database\Eloquent\Relations\MorphTo;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;
use RuntimeException;

class PaymentController extends Controller
{
    public function index(): Response
    {
        $paymentPage = Payment::query()
            ->with([
                'user',
                'payable' => fn (MorphTo $morphTo) => $morphTo->morphWith([
                    ServiceOrder::class => ['serviceListing'],
                    Appointment::class => ['consultationType'],
                ]),
            ])
            ->latest('id')
            ->paginate(50);

        return Inertia::render('admin/payments', [
            'payments' => $paymentPage->getCollection()
                ->map(fn (Payment $payment) => MarketplacePresenter::payment($payment))
                ->all(),
            'pagination' => PaginationPresenter::meta($paymentPage),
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

        if ($payment->status !== Payment::STATUS_PAID) {
            return back()->withErrors(['payment' => 'Only paid payments can be refunded.']);
        }

        try {
            $refund = $payments->refund($payment, null, $validated['reason'] ?? 'Refunded by administrator');
        } catch (PaymentException $exception) {
            return back()->withErrors(['payment' => $exception->getMessage()]);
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
