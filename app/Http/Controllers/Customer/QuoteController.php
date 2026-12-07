<?php

namespace App\Http\Controllers\Customer;

use App\Actions\CreateServiceOrder;
use App\Http\Controllers\Controller;
use App\Models\Inquiry;
use App\Models\Quote;
use App\Models\ServiceOrder;
use App\Support\Payments\PaymentService;
use Illuminate\Foundation\Auth\Access\AuthorizesRequests;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Log;
use RuntimeException;

class QuoteController extends Controller
{
    use AuthorizesRequests;

    /**
     * Accept a quote: creates the service order and copies the provider's
     * workflow template milestones into the new case (case-specific rows,
     * so later edits never touch the template or other cases).
     */
    public function accept(Request $request, Quote $quote, CreateServiceOrder $createOrder): RedirectResponse
    {
        $this->authorize('accept', $quote);

        $order = DB::transaction(function () use ($quote, $createOrder): ServiceOrder {
            $quote->update(['status' => Quote::STATUS_ACCEPTED]);

            $inquiry = $quote->inquiry;
            $inquiry->update(['status' => Inquiry::STATUS_CONVERTED]);

            return $createOrder->handle(
                customerUserId: $quote->customer_user_id,
                provider: $quote->providerAccount,
                listing: $inquiry->serviceListing,
                amount: $quote->amount,
                currency: $quote->currency,
                links: ['quote_id' => $quote->id, 'inquiry_id' => $inquiry->id],
                note: 'Quote accepted by customer; order created.',
            );
        });

        if ((float) $quote->amount > 0) {
            $payments = app(PaymentService::class);
            $payment = $payments->createPayment($request->user(), $order, (float) $quote->amount, $quote->currency);

            try {
                $initialized = $payments->initialize($payment);
            } catch (RuntimeException $e) {
                Log::warning('Payment gateway initialization failed', [
                    'payment_reference' => $payment->reference,
                    'gateway' => $payment->gateway,
                    'user_id' => $request->user()->id,
                    'error' => $e->getMessage(),
                ]);

                return redirect('/customer/orders/'.$order->id)
                    ->withErrors(['payment' => 'Payment gateway is unavailable right now. Your order is awaiting payment — you can retry payment from the order page.']);
            }

            return redirect($initialized['authorization_url']);
        }

        return redirect('/customer/orders/'.$order->id);
    }

    /**
     * Decline a quote. The inquiry stays open for follow-up conversation.
     */
    public function decline(Quote $quote): RedirectResponse
    {
        $this->authorize('accept', $quote);

        $quote->update(['status' => Quote::STATUS_DECLINED]);

        return back();
    }
}
