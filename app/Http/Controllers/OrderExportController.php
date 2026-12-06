<?php

namespace App\Http\Controllers;

use App\Models\CaseMilestone;
use App\Models\CaseNote;
use App\Models\ProviderProfile;
use App\Models\ServiceOrder;
use Illuminate\Foundation\Auth\Access\AuthorizesRequests;
use Illuminate\Http\Request;
use Symfony\Component\HttpFoundation\StreamedResponse;

/**
 * CSV case export for a service order.
 *
 * Staff (admin/provider members) get the full record including
 * internal milestones and internal notes. Customers get a copy with
 * internal material excluded — same endpoint, filtered by audience.
 */
class OrderExportController extends Controller
{
    use AuthorizesRequests;

    public function __invoke(Request $request, ServiceOrder $order): StreamedResponse
    {
        $this->authorize('view', $order);

        $user = $request->user();
        $isStaff = $user->isAdmin()
            || $user->belongsToProviderAccount($order->providerAccount);

        $order->load([
            'customer',
            'providerAccount.profile',
            'serviceListing',
            'milestones.attachments',
            'notes.author',
            'payments',
        ]);

        $milestones = $isStaff
            ? $order->milestones
            : $order->milestones->where('visibility', CaseMilestone::VISIBILITY_CUSTOMER);

        $notes = $isStaff
            ? $order->notes
            : $order->notes->where('visibility', CaseNote::VISIBILITY_CUSTOMER);

        $profileName = ProviderProfile::query()
            ->where('provider_account_id', $order->provider_account_id)
            ->value('name');
        $providerName = is_string($profileName) && $profileName !== '' ? $profileName : 'Provider';

        return response()->streamDownload(function () use ($order, $milestones, $notes, $providerName): void {
            $handle = fopen('php://output', 'w');

            if ($handle === false) {
                return;
            }

            $row = function (array $columns) use ($handle): void {
                fputcsv($handle, $columns);
            };

            $row(['Leappoint service order export', $order->order_number]);
            $row(['Provider', $providerName]);
            $row(['Service', $order->serviceListing->name]);
            $row(['Customer', $order->customer->name]);
            $row(['Status', $order->status]);
            $row(['Amount', $order->amount.' '.($order->currency ?? '')]);
            $row(['Created', $order->created_at?->toIso8601String() ?? '']);
            $row([]);

            $row(['Milestones']);
            $row(['Name', 'State', 'Visibility', 'Responsible party', 'Customer action required', 'Attachments', 'Updated']);
            foreach ($milestones as $milestone) {
                $row([
                    $milestone->name,
                    $milestone->state,
                    $milestone->visibility,
                    $milestone->responsible_party,
                    $milestone->customer_action_required ?? '',
                    $milestone->attachments->pluck('original_name')->implode('; '),
                    $milestone->updated_at?->toIso8601String() ?? '',
                ]);
            }
            $row([]);

            $row(['Case notes and updates']);
            $row(['Visibility', 'Author', 'Date', 'Text']);
            foreach ($notes as $note) {
                $row([
                    $note->visibility,
                    $note->author->name,
                    $note->created_at?->toIso8601String() ?? '',
                    $note->body,
                ]);
            }
            $row([]);

            $row(['Payments']);
            $row(['Reference', 'Status', 'Amount', 'Currency', 'Gateway', 'Created']);
            foreach ($order->payments as $payment) {
                $row([
                    $payment->reference,
                    $payment->status,
                    $payment->amount,
                    $payment->currency,
                    $payment->gateway,
                    $payment->created_at?->toIso8601String() ?? '',
                ]);
            }

            fclose($handle);
        }, 'order-'.$order->order_number.'-export.csv', [
            'Content-Type' => 'text/csv',
        ]);
    }
}
