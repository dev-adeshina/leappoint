<?php

namespace App\Http\Controllers;

use App\Models\Inquiry;
use App\Models\ServiceListing;
use App\Models\User;
use App\Notifications\InquiryReceived;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Notification;
use Illuminate\Validation\Rule;

class InquiryController extends Controller
{
    /**
     * Store a customer inquiry against a published listing.
     * The customer is always the signed-in user (never form-supplied identity).
     */
    public function store(Request $request, ServiceListing $service): RedirectResponse
    {
        abort_unless($service->status === ServiceListing::STATUS_PUBLISHED, 404);

        $validated = $request->validate([
            'subject' => ['required', 'string', 'max:255'],
            'message' => ['required', 'string', 'min:20'],
            'contactPreference' => ['nullable', Rule::in(['in_app', 'email'])],
        ]);

        $inquiry = null;

        $reference = DB::transaction(function () use ($request, $service, $validated, &$inquiry): string {
            do {
                $reference = 'INQ-2026-'.random_int(1000, 9999);
            } while (Inquiry::query()->where('reference', $reference)->exists());

            $inquiry = Inquiry::query()->create([
                'reference' => $reference,
                'customer_user_id' => $request->user()->id,
                'provider_account_id' => $service->provider_account_id,
                'service_listing_id' => $service->id,
                'subject' => $validated['subject'],
                'message' => $validated['message'],
                'status' => Inquiry::STATUS_NEW,
            ]);

            return $reference;
        });

        $memberIds = $service->providerAccount->members()
            ->where('status', 'active')
            ->pluck('user_id')
            ->merge([$service->provider_account_id ? $service->providerAccount->owner_user_id : null])
            ->filter()
            ->unique();

        Notification::send(
            User::query()->whereIn('id', $memberIds)->get(),
            new InquiryReceived(
                'New inquiry',
                $request->user()->name.' asked about '.$service->name.': '.$validated['subject'],
                '/provider/inquiries/'.$inquiry->id,
            ),
        );

        return redirect("/services/{$service->id}/inquire?".http_build_query([
            'sent' => $reference,
            'subject' => $validated['subject'],
        ]));
    }
}
