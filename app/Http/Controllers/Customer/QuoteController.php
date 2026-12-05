<?php

namespace App\Http\Controllers\Customer;

use App\Http\Controllers\Controller;
use App\Models\CaseMilestone;
use App\Models\Inquiry;
use App\Models\Quote;
use App\Models\ServiceOrder;
use App\Models\ServiceOrderStatusHistory;
use App\Models\WorkflowTemplate;
use App\Support\Payments\PaymentService;
use Illuminate\Foundation\Auth\Access\AuthorizesRequests;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use RuntimeException;

class QuoteController extends Controller
{
    use AuthorizesRequests;

    /**
     * Accept a quote: creates the service order and copies the provider's
     * workflow template milestones into the new case (case-specific rows,
     * so later edits never touch the template or other cases).
     */
    public function accept(Request $request, Quote $quote): RedirectResponse
    {
        $this->authorize('accept', $quote);

        $order = DB::transaction(function () use ($quote): ServiceOrder {
            $quote->update(['status' => Quote::STATUS_ACCEPTED]);

            $inquiry = $quote->inquiry;
            $inquiry->update(['status' => Inquiry::STATUS_CONVERTED]);

            do {
                $orderNumber = 'LP-2026-'.random_int(1000, 9999);
            } while (ServiceOrder::query()->where('order_number', $orderNumber)->exists());

            $order = ServiceOrder::query()->create([
                'order_number' => $orderNumber,
                'customer_user_id' => $quote->customer_user_id,
                'provider_account_id' => $quote->provider_account_id,
                'service_listing_id' => $inquiry->service_listing_id,
                'quote_id' => $quote->id,
                'inquiry_id' => $inquiry->id,
                'status' => (float) $quote->amount > 0 ? ServiceOrder::STATUS_AWAITING_PAYMENT : ServiceOrder::STATUS_IN_PROGRESS,
                'amount' => $quote->amount,
                'currency' => $quote->currency,
            ]);

            $template = WorkflowTemplate::query()
                ->with('milestones')
                ->where('provider_account_id', $quote->provider_account_id)
                ->where('status', 'active')
                ->when(
                    $inquiry->serviceListing !== null,
                    fn ($builder) => $builder
                        ->where(fn ($inner) => $inner
                            ->where('service_category_id', $inquiry->serviceListing->service_category_id)
                            ->orWhereNull('service_category_id')),
                )
                ->orderByRaw('case when service_category_id is null then 1 else 0 end')
                ->orderBy('id')
                ->first();

            if ($template !== null) {
                foreach ($template->milestones as $index => $templateMilestone) {
                    $order->milestones()->create([
                        'workflow_template_milestone_id' => $templateMilestone->id,
                        'name' => $templateMilestone->name,
                        'description' => $templateMilestone->description,
                        'sequence' => $templateMilestone->sequence,
                        'state' => $index === 0 && (float) $quote->amount <= 0
                            ? CaseMilestone::STATE_IN_PROGRESS
                            : CaseMilestone::STATE_NOT_STARTED,
                        'responsible_party' => $templateMilestone->responsible_party,
                        'visibility' => CaseMilestone::VISIBILITY_CUSTOMER,
                    ]);
                }
            }

            ServiceOrderStatusHistory::query()->create([
                'service_order_id' => $order->id,
                'status' => $order->status,
                'changed_by' => $quote->customer_user_id,
                'note' => 'Quote accepted by customer; order created.',
            ]);

            return $order;
        });

        if ((float) $quote->amount > 0) {
            $payments = app(PaymentService::class);
            $payment = $payments->createPayment($request->user(), $order, (float) $quote->amount, $quote->currency);

            try {
                $initialized = $payments->initialize($payment);
            } catch (RuntimeException) {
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
