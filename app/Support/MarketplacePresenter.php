<?php

namespace App\Support;

use App\Models\Appointment;
use App\Models\CaseMilestone;
use App\Models\CaseNote;
use App\Models\ConsultationAvailability;
use App\Models\ConsultationType;
use App\Models\ProviderAccount;
use App\Models\ProviderProfile;
use App\Models\ServiceListing;
use App\Models\ServiceOrder;

/**
 * Maps database models to the exact array shapes the Inertia React
 * pages already consume (resources/js/types/marketplace.ts), so the
 * prototype mocks can be swapped for server props without page rewrites.
 */
class MarketplacePresenter
{
    public static function providerTypeLabel(string $type): string
    {
        return match ($type) {
            'travel_agent' => 'Travel agent',
            'tourism_agency' => 'Tourism agency',
            'other' => 'Other travel professional',
            default => 'Consultant',
        };
    }

    /**
     * @return array<string, mixed>
     */
    public static function listing(ServiceListing $listing): array
    {
        $account = $listing->providerAccount;
        $profile = $account->profile;

        return [
            'id' => (string) $listing->id,
            'providerId' => (string) $listing->provider_account_id,
            'providerName' => $profile->name ?? $account->owner->name,
            'providerTypeLabel' => self::providerTypeLabel($account->provider_type),
            'providerLocation' => $profile->location ?? '',
            'category' => $listing->category->name ?? '',
            'name' => $listing->name,
            'shortDescription' => $listing->short_description,
            'deliverables' => $listing->deliverables ?? [],
            'destinations' => $listing->destinations ?? [],
            'languages' => $listing->languages ?? [],
            'pricingMethod' => $listing->pricing_method,
            'price' => $listing->price !== null ? (float) $listing->price : null,
            'currency' => $listing->currency ?? 'GBP',
            'estimatedDuration' => $listing->estimated_duration ?? '',
            'prerequisites' => $listing->prerequisites ?? [],
            'terms' => $listing->terms ?? '',
        ];
    }

    /**
     * @return array<string, mixed>
     */
    public static function provider(ProviderAccount $account, ?ProviderProfile $profile = null): array
    {
        $profile ??= $account->profile;

        return [
            'id' => (string) $account->id,
            'name' => $profile->name ?? $account->owner->name,
            'type' => $account->provider_type,
            'typeLabel' => self::providerTypeLabel($account->provider_type),
            'description' => $profile->description ?? '',
            'location' => $profile->location ?? '',
            'destinations' => $profile->destinations ?? [],
            'languages' => $profile->languages ?? [],
            'hours' => $profile->operating_hours ?? '',
            'consultationFromMinutes' => 30,
        ];
    }

    /**
     * @return array<string, mixed>
     */
    public static function consultation(ConsultationType $consultation): array
    {
        $profile = $consultation->providerAccount->profile;

        return [
            'id' => (string) $consultation->id,
            'providerId' => (string) $consultation->provider_account_id,
            'providerName' => $profile->name,
            'title' => $consultation->title,
            'description' => $consultation->description ?? '',
            'isFree' => (bool) $consultation->is_free,
            'durationMinutes' => $consultation->duration_minutes,
            'price' => $consultation->price !== null ? (float) $consultation->price : null,
            'currency' => $consultation->currency ?? 'GBP',
            'format' => $consultation->format,
            'timezone' => $consultation->timezone,
        ];
    }

    /**
     * @return array<string, mixed>
     */
    public static function appointment(Appointment $appointment): array
    {
        return [
            'id' => (string) $appointment->id,
            'providerName' => $appointment->providerAccount->profile->name,
            'customerName' => $appointment->customer->name,
            'consultationTitle' => $appointment->consultationType->title,
            'startsAtLabel' => $appointment->starts_at->format('D j M Y, H:i')
                .'–'.$appointment->ends_at->format('H:i'),
            'durationMinutes' => (int) $appointment->starts_at->diffInMinutes($appointment->ends_at),
            'format' => $appointment->consultationType->format,
            'timezone' => $appointment->timezone,
            'status' => $appointment->status,
        ];
    }

    /**
     * @return array<string, mixed>
     */
    public static function availability(ConsultationAvailability $availability): array
    {
        $dayNames = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];

        return [
            'id' => (string) $availability->id,
            'consultationTypeId' => (string) $availability->consultation_type_id,
            'consultationTitle' => $availability->consultationType->title,
            'dayLabel' => $availability->specific_date !== null
                ? $availability->specific_date->format('D j M Y')
                : ($dayNames[$availability->day_of_week] ?? 'Weekly'),
            'startTime' => substr((string) $availability->start_time, 0, 5),
            'endTime' => substr((string) $availability->end_time, 0, 5),
            'timezone' => $availability->timezone,
            'isActive' => (bool) $availability->is_active,
        ];
    }

    /**
     * @return array<string, mixed>
     */
    public static function milestone(CaseMilestone $milestone, string $updatedByFallback): array
    {
        $latestHistory = $milestone->history->first();
        $changerName = $latestHistory?->changer->name;

        return [
            'id' => (string) $milestone->id,
            'name' => $milestone->name,
            'description' => $milestone->description ?? '',
            'sequence' => $milestone->sequence,
            'state' => $milestone->state,
            'responsibleParty' => self::responsiblePartyLabel($milestone->responsible_party),
            'visibility' => $milestone->visibility,
            'customerActionRequired' => $milestone->customer_action_required,
            'dueEstimate' => $milestone->due_estimate_label,
            'updatedAt' => $milestone->updated_at?->format('j M Y') ?? '—',
            'updatedBy' => $changerName ?? $updatedByFallback,
        ];
    }

    /**
     * @return array<string, mixed>
     */
    public static function order(ServiceOrder $order, bool $includeMilestones = false, bool $customerVisibleOnly = false): array
    {
        $providerName = $order->providerAccount->profile->name;

        $milestones = $includeMilestones
            ? $order->milestones
                ->when($customerVisibleOnly, fn ($collection) => $collection->where('visibility', CaseMilestone::VISIBILITY_CUSTOMER))
                ->map(fn (CaseMilestone $milestone) => self::milestone($milestone, $providerName))
                ->values()
                ->all()
            : [];

        return [
            'id' => (string) $order->id,
            'orderNumber' => $order->order_number,
            'customerName' => $order->customer->name,
            'providerName' => $providerName,
            'providerId' => (string) $order->provider_account_id,
            'serviceName' => $order->serviceListing->name,
            'status' => $order->status,
            'amount' => $order->amount !== null ? (float) $order->amount : null,
            'currency' => $order->currency ?? 'GBP',
            'createdAt' => $order->created_at?->format('j M Y') ?? '',
            'milestones' => $milestones,
        ];
    }

    /**
     * @return array<string, mixed>
     */
    public static function note(CaseNote $note): array
    {
        return [
            'id' => (string) $note->id,
            'text' => $note->body,
            'meta' => trim(($note->created_at?->format('j M Y') ?? '').' by '.$note->author->name),
        ];
    }

    public static function responsiblePartyLabel(string $party): string
    {
        return match ($party) {
            'customer' => 'Customer',
            'external_authority' => 'External authority',
            'external_institution' => 'External institution',
            'school' => 'School',
            'employer' => 'Employer',
            'provider' => 'Provider',
            default => ucfirst(str_replace('_', ' ', $party)),
        };
    }
}
