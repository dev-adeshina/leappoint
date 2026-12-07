<?php

namespace App\Http\Controllers;

use App\Actions\CreateServiceOrder;
use App\Models\ServiceListing;
use App\Support\Currencies;
use App\Support\Payments\PaymentService;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Log;
use RuntimeException;

class PurchaseController extends Controller
{
    /**
     * Buy a fixed-price listing directly: create the order and start
     * checkout with the configured gateway.
     */
    public function store(
        Request $request,
        ServiceListing $service,
        CreateServiceOrder $createOrder,
        PaymentService $payments,
    ): RedirectResponse {
        abort_unless($service->status === ServiceListing::STATUS_PUBLISHED, 404);

        $canBuyDirectly = $service->price !== null
            && in_array($service->pricing_method, [ServiceListing::PRICING_FIXED, ServiceListing::PRICING_BOTH], true);

        if (! $canBuyDirectly) {
            return back()->withErrors(['purchase' => 'This service is priced by quote. Send an inquiry instead.']);
        }

        $order = DB::transaction(fn () => $createOrder->handle(
            customerUserId: $request->user()->id,
            provider: $service->providerAccount,
            listing: $service,
            amount: $service->price,
            currency: $service->currency ?? Currencies::defaultCode(),
            note: 'Direct purchase from listing.',
        ));

        $payment = $payments->createPayment(
            $request->user(),
            $order,
            $service->price,
            $service->currency ?? Currencies::defaultCode(),
        );

        try {
            $checkout = $payments->initialize($payment);
        } catch (RuntimeException $e) {
            Log::warning('Payment gateway initialization failed', [
                'payment_reference' => $payment->reference,
                'gateway' => $payment->gateway,
                'user_id' => $request->user()->id,
                'error' => $e->getMessage(),
            ]);

            return redirect('/customer/orders/'.$order->id)
                ->withErrors(['payment' => 'Payment gateway is unavailable right now. Your order is awaiting payment — retry from the order page.']);
        }

        return redirect()->away($checkout['authorization_url']);
    }
}
