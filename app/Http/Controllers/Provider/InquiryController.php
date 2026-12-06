<?php

namespace App\Http\Controllers\Provider;

use App\Http\Controllers\Controller;
use App\Models\Inquiry;
use App\Models\ProviderProfile;
use App\Models\Quote;
use App\Notifications\QuoteSent;
use App\Support\AuditLogger;
use App\Support\Currencies;
use App\Support\MarketplacePresenter;
use App\Support\PaginationPresenter;
use App\Support\ProviderAccountResolver;
use Illuminate\Foundation\Auth\Access\AuthorizesRequests;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Notification;
use Illuminate\Support\Str;
use Inertia\Inertia;
use Inertia\Response;

class InquiryController extends Controller
{
    use AuthorizesRequests;

    public function index(Request $request): Response
    {
        $query = $request->query('q', '');
        $status = $request->query('status', '');

        $inquiryPage = Inquiry::query()
            ->with(['customer', 'providerAccount.profile', 'serviceListing'])
            ->whereIn('provider_account_id', ProviderAccountResolver::approvedAccountIdsFor($request->user()))
            ->when($status === 'new', fn ($builder) => $builder->whereIn('status', [
                Inquiry::STATUS_NEW,
                Inquiry::STATUS_AWAITING_PROVIDER,
            ]))
            ->when($status !== '' && $status !== 'new', fn ($builder) => $builder->where('status', $status))
            ->when($query !== '', fn ($builder) => $builder->where(function ($inner) use ($query) {
                $inner->where('reference', 'like', "%{$query}%")
                    ->orWhere('subject', 'like', "%{$query}%")
                    ->orWhereHas('customer', fn ($customer) => $customer->where('name', 'like', "%{$query}%"));
            }))
            ->orderByDesc('created_at')
            ->paginate(20);

        return Inertia::render('provider/inquiries', [
            'inquiries' => $inquiryPage->getCollection()
                ->map(fn (Inquiry $inquiry) => MarketplacePresenter::inquiry($inquiry))
                ->all(),
            'pagination' => PaginationPresenter::meta($inquiryPage),
            'filters' => ['q' => $query, 'status' => $status],
        ]);
    }

    public function show(Inquiry $inquiry): Response
    {
        $this->authorize('view', $inquiry);

        $inquiry->load(['customer', 'providerAccount.profile', 'serviceListing', 'quotes']);

        return Inertia::render('provider/inquiry-detail', [
            'currencies' => Currencies::supported(),
            'defaultCurrency' => Currencies::defaultCode(),
            'inquiry' => MarketplacePresenter::inquiry($inquiry),
            'quote' => $inquiry->quotes->last() !== null
                ? MarketplacePresenter::quote($inquiry->quotes->last())
                : null,
        ]);
    }

    /**
     * Send a quote for an inquiry and notify the customer.
     */
    public function storeQuote(Request $request, Inquiry $inquiry): RedirectResponse
    {
        $this->authorize('create', [Quote::class, $inquiry]);

        $request->merge(['currency' => strtoupper((string) $request->input('currency'))]);

        $validated = $request->validate([
            'amount' => ['required', 'numeric', 'min:0.01'],
            'currency' => ['required', 'string', Currencies::rule()],
            'terms' => ['required', 'string', 'min:10', 'max:2000'],
        ]);

        $quote = $inquiry->quotes()->create([
            'provider_account_id' => $inquiry->provider_account_id,
            'customer_user_id' => $inquiry->customer_user_id,
            'amount' => $validated['amount'],
            'currency' => strtoupper($validated['currency']),
            'terms' => $validated['terms'],
            'status' => Quote::STATUS_SENT,
        ]);

        $inquiry->update(['status' => Inquiry::STATUS_QUOTE_SENT]);

        $providerName = ProviderProfile::query()
            ->where('provider_account_id', $inquiry->provider_account_id)
            ->value('name');

        Notification::send($inquiry->customer, new QuoteSent(
            'You received a quote',
            (is_string($providerName) && $providerName !== '' ? $providerName : 'Your provider').' quoted '.Str::limit($validated['terms'], 80),
            '/customer/inquiries/'.$inquiry->id,
        ));

        AuditLogger::log($request->user(), 'Sent quote to customer', $quote, [
            'subject_label' => $inquiry->reference,
        ]);

        return back();
    }
}
