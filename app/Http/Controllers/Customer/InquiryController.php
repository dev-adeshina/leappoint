<?php

namespace App\Http\Controllers\Customer;

use App\Http\Controllers\Controller;
use App\Models\Inquiry;
use App\Models\ServiceOrder;
use App\Support\MarketplacePresenter;
use Illuminate\Foundation\Auth\Access\AuthorizesRequests;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;

class InquiryController extends Controller
{
    use AuthorizesRequests;

    /**
     * Customer view of one inquiry and its latest quote.
     */
    public function show(Request $request, Inquiry $inquiry): Response
    {
        abort_unless($inquiry->customer_user_id === $request->user()->id, 403);

        $inquiry->load(['customer', 'providerAccount.profile', 'serviceListing', 'quotes']);

        $quote = $inquiry->quotes->last();

        $order = $quote !== null
            ? ServiceOrder::query()
                ->where('quote_id', $quote->id)
                ->first()
            : null;

        return Inertia::render('customer/inquiry-detail', [
            'inquiry' => MarketplacePresenter::inquiry($inquiry),
            'quote' => $quote !== null ? MarketplacePresenter::quote($quote) : null,
            'orderId' => $order !== null ? (string) $order->id : null,
        ]);
    }
}
