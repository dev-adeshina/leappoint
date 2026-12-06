<?php

namespace App\Actions;

use App\Models\CaseMilestone;
use App\Models\ProviderAccount;
use App\Models\ServiceListing;
use App\Models\ServiceOrder;
use App\Models\ServiceOrderStatusHistory;
use App\Models\WorkflowTemplate;

/**
 * Creates a service order and copies the provider's active workflow
 * template into case-specific milestones (later template edits never
 * touch existing cases).
 */
class CreateServiceOrder
{
    /**
     * @param  array{quote_id?: int|null, inquiry_id?: int|null}  $links
     */
    public function handle(
        int $customerUserId,
        ProviderAccount $provider,
        ?ServiceListing $listing,
        float|string|null $amount,
        ?string $currency,
        array $links = [],
        string $note = 'Order created.',
    ): ServiceOrder {
        $requiresPayment = $amount !== null && (float) $amount > 0;

        do {
            $orderNumber = 'LP-2026-'.random_int(1000, 9999);
        } while (ServiceOrder::query()->where('order_number', $orderNumber)->exists());

        $order = ServiceOrder::query()->create([
            'order_number' => $orderNumber,
            'customer_user_id' => $customerUserId,
            'provider_account_id' => $provider->id,
            'service_listing_id' => $listing?->id,
            'quote_id' => $links['quote_id'] ?? null,
            'inquiry_id' => $links['inquiry_id'] ?? null,
            'status' => $requiresPayment ? ServiceOrder::STATUS_AWAITING_PAYMENT : ServiceOrder::STATUS_IN_PROGRESS,
            'amount' => $amount,
            'currency' => $currency,
        ]);

        $template = WorkflowTemplate::query()
            ->with('milestones')
            ->where('provider_account_id', $provider->id)
            ->where('status', 'active')
            ->when(
                $listing !== null,
                fn ($builder) => $builder
                    ->where(fn ($inner) => $inner
                        ->where('service_category_id', $listing->service_category_id)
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
                    'state' => $index === 0 && ! $requiresPayment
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
            'changed_by' => $customerUserId,
            'note' => $note,
        ]);

        return $order;
    }
}
