<?php

namespace App\Support;

use App\Models\Appointment;
use App\Models\Attachment;
use App\Models\AuditEvent;
use App\Models\CaseMilestone;
use App\Models\CaseNote;
use App\Models\CommissionRecord;
use App\Models\ConsultationAvailability;
use App\Models\ConsultationType;
use App\Models\Conversation;
use App\Models\FlightBooking;
use App\Models\HotelBooking;
use App\Models\Inquiry;
use App\Models\Payment;
use App\Models\PayoutRecord;
use App\Models\ProviderAccount;
use App\Models\ProviderApplication;
use App\Models\ProviderClient;
use App\Models\ProviderMember;
use App\Models\ProviderProfile;
use App\Models\Quote;
use App\Models\Review;
use App\Models\ServiceListing;
use App\Models\ServiceOrder;
use App\Models\SupportCase;
use App\Models\User;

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
            'currency' => $listing->currency ?? Currencies::defaultCode(),
            'estimatedDuration' => $listing->estimated_duration ?? '',
            'prerequisites' => $listing->prerequisites ?? [],
            'terms' => $listing->terms ?? '',
            'status' => $listing->status,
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
            'currency' => $consultation->currency ?? Currencies::defaultCode(),
            'format' => $consultation->format,
            'timezone' => $consultation->timezone,
        ];
    }

    /**
     * @return array<string, mixed>
     */
    public static function appointment(Appointment $appointment): array
    {
        $latestPayment = $appointment->payments->last();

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
            'meetingDetails' => $appointment->meeting_details,
            'paymentId' => $latestPayment !== null ? (string) $latestPayment->id : null,
            'paymentStatus' => $latestPayment?->status,
        ];
    }

    /**
     * @return array<string, mixed>
     */
    public static function payment(Payment $payment): array
    {
        $payable = $payment->payable;

        $payableLabel = match (true) {
            $payable instanceof ServiceOrder => $payable->order_number.' · '.(self::listingName($payable->service_listing_id) ?? 'Service order'),
            $payable instanceof Appointment => $payable->appointment_number.' · '.(self::consultationTitle($payable->consultation_type_id) ?? 'Consultation'),
            default => $payment->reference,
        };

        return [
            'id' => (string) $payment->id,
            'reference' => $payment->reference,
            'payerName' => $payment->user->name,
            'payableLabel' => $payableLabel,
            'amount' => (float) $payment->amount,
            'currency' => $payment->currency,
            'status' => $payment->status,
            'gateway' => $payment->gateway,
            'gatewayLabel' => $payment->gateway,
            'createdAtLabel' => $payment->created_at?->format('j M Y') ?? '',
        ];
    }

    /**
     * @return array<string, mixed>
     */
    public static function commission(CommissionRecord $commission): array
    {
        $order = $commission->serviceOrder;

        return [
            'id' => (string) $commission->id,
            'paymentReference' => $commission->payment->reference,
            'payerName' => $commission->payment->user->name,
            'providerName' => self::providerProfileName($commission->provider_account_id) ?? 'Platform',
            'orderLabel' => $order !== null
                ? $order->order_number.' · '.(self::listingName($order->service_listing_id) ?? 'Service order')
                : 'Appointment / other',
            'ratePercent' => round(((float) $commission->rate) * 100, 2),
            'amount' => (float) $commission->amount,
            'currency' => $commission->currency,
            'status' => $commission->status,
            'createdAtLabel' => $commission->created_at?->format('j M Y') ?? '',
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
            'dayOfWeek' => $availability->day_of_week,
            'specificDate' => $availability->specific_date?->format('Y-m-d'),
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
            'attachments' => $milestone->attachments
                ->map(fn (Attachment $attachment) => self::attachment($attachment))
                ->all(),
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

        $latestPayment = $order->payments->last();

        return [
            'id' => (string) $order->id,
            'orderNumber' => $order->order_number,
            'paymentId' => $latestPayment !== null ? (string) $latestPayment->id : null,
            'paymentStatus' => $latestPayment?->status,
            'customerName' => $order->customer->name,
            'providerName' => $providerName,
            'providerId' => (string) $order->provider_account_id,
            'serviceName' => $order->serviceListing->name,
            'status' => $order->status,
            'amount' => $order->amount !== null ? (float) $order->amount : null,
            'currency' => $order->currency ?? Currencies::defaultCode(),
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

    /**
     * @return array<string, mixed>
     */
    public static function conversation(Conversation $conversation, User $currentUser): array
    {
        $context = $conversation->context;
        $customerId = $context->customer_user_id ?? null;

        $contextLabel = match (true) {
            $context instanceof ServiceOrder => $context->order_number.' · '.$context->serviceListing->name,
            $context instanceof Inquiry => $context->reference.' · '.$context->subject,
            $context instanceof Appointment => $context->appointment_number.' · '.$context->starts_at->format('j M Y, H:i'),
            default => 'Conversation',
        };

        $otherParty = $conversation->participants->firstWhere('user_id', '!=', $currentUser->id);

        $messages = $conversation->messages->map(fn ($message) => [
            'id' => (string) $message->id,
            'senderName' => $message->sender->name,
            'senderRole' => $customerId !== null && $message->sender_user_id === $customerId ? 'customer' : 'provider',
            'body' => $message->body,
            'attachments' => $message->attachments
                ->map(fn (Attachment $attachment) => self::attachment($attachment))
                ->all(),
            'sentAtLabel' => $message->created_at?->format('j M, H:i') ?? '',
        ])->all();

        $lastMessage = $conversation->messages->last();
        $preview = '';
        $updatedAtLabel = '';

        if ($lastMessage !== null) {
            $firstAttachmentName = 'file';

            foreach ($lastMessage->attachments as $lastAttachment) {
                $firstAttachmentName = $lastAttachment->original_name;
                break;
            }

            $preview = trim($lastMessage->body) !== ''
                ? $lastMessage->body
                : 'Attachment · '.$firstAttachmentName;
            $updatedAtLabel = $lastMessage->created_at?->format('j M, H:i') ?? '';
        }

        return [
            'id' => (string) $conversation->id,
            'contextType' => match (true) {
                $context instanceof ServiceOrder => 'service_order',
                $context instanceof Inquiry => 'inquiry',
                $context instanceof Appointment => 'appointment',
                default => 'booking',
            },
            'contextLabel' => $contextLabel,
            'otherPartyName' => $otherParty?->user->name ?? 'Participant',
            'preview' => $preview,
            'updatedAtLabel' => $updatedAtLabel,
            'unreadCount' => $conversation->unreadCountFor($currentUser),
            'messages' => $messages,
        ];
    }

    /**
     * @return array<string, mixed>
     */
    public static function inquiry(Inquiry $inquiry): array
    {
        return [
            'id' => (string) $inquiry->id,
            'reference' => $inquiry->reference,
            'serviceId' => (string) $inquiry->service_listing_id,
            'serviceName' => $inquiry->serviceListing->name,
            'providerName' => $inquiry->providerAccount->profile->name,
            'customerName' => $inquiry->customer->name,
            'subject' => $inquiry->subject,
            'message' => $inquiry->message,
            'status' => $inquiry->status,
            'createdAtLabel' => $inquiry->created_at?->format('j M Y') ?? '',
        ];
    }

    /**
     * @return array<string, mixed>
     */
    public static function quote(Quote $quote): array
    {
        return [
            'id' => (string) $quote->id,
            'inquiryId' => (string) $quote->inquiry_id,
            'amount' => (float) $quote->amount,
            'currency' => $quote->currency,
            'terms' => $quote->terms ?? '',
            'status' => $quote->status,
            'expiresAtLabel' => $quote->expires_at?->format('j M Y') ?? null,
        ];
    }

    /**
     * @return array<string, mixed>
     */
    public static function application(ProviderApplication $application): array
    {
        return [
            'id' => (string) $application->id,
            'businessName' => $application->business_name,
            'providerTypeLabel' => self::providerTypeLabel($application->provider_type),
            'contactName' => $application->contact_name,
            'email' => $application->email,
            'location' => $application->location ?? '',
            'servicesSummary' => $application->services_summary,
            'submittedAtLabel' => $application->created_at?->format('j M Y') ?? '',
            'status' => $application->status,
        ];
    }

    /**
     * @return array<string, mixed>
     */
    public static function client(ProviderClient $client): array
    {
        return [
            'id' => (string) $client->id,
            'name' => $client->name,
            'email' => $client->email,
            'phone' => $client->phone ?? '',
            'location' => $client->location ?? '',
            'ordersCount' => $client->user_id !== null
                ? ServiceOrder::query()->where('customer_user_id', $client->user_id)->count()
                : 0,
            'bookingsCount' => 0,
            'notes' => $client->notes ?? '',
        ];
    }

    /**
     * @return array<string, mixed>
     */
    public static function member(ProviderMember $member): array
    {
        return [
            'id' => (string) $member->id,
            'name' => $member->user->name,
            'email' => $member->user->email,
            'role' => $member->role,
            'status' => $member->status,
        ];
    }

    /**
     * @return array<string, mixed>
     */
    public static function supportCase(SupportCase $case): array
    {
        $related = $case->related;

        $relatedLabel = match (true) {
            $related instanceof ServiceOrder => $related->order_number,
            $related instanceof Inquiry => $related->reference,
            $related instanceof Appointment => $related->appointment_number,
            $related instanceof Conversation => 'Conversation #'.$related->id,
            $related instanceof Review => 'Review #'.$related->id,
            default => 'Support case',
        };

        return [
            'id' => (string) $case->id,
            'subject' => $case->subject,
            'openedByName' => $case->opener->name,
            'relatedLabel' => $relatedLabel,
            'status' => $case->status,
            'createdAtLabel' => $case->created_at?->format('j M Y') ?? '',
            'description' => $case->description ?? '',
            'reference' => $case->reference,
        ];
    }

    /**
     * @return array<string, mixed>
     */
    public static function review(Review $review): array
    {
        $transaction = $review->reviewable;

        return [
            'id' => (string) $review->id,
            'authorName' => $review->user->name,
            'providerName' => $review->providerAccount->profile->name ?? '',
            'providerId' => (string) $review->provider_account_id,
            'rating' => $review->rating,
            'content' => $review->content ?? '',
            'status' => $review->status,
            'providerResponse' => $review->provider_response,
            'respondedAtLabel' => $review->responded_at?->format('j M Y') ?? null,
            'createdAtLabel' => $review->created_at?->format('j M Y') ?? '',
            'reviewableLabel' => match (true) {
                $transaction instanceof ServiceOrder => $transaction->order_number.' · '.(self::listingName($transaction->service_listing_id) ?? 'Service order'),
                $transaction instanceof Appointment => $transaction->appointment_number.' · '.(self::consultationTitle($transaction->consultation_type_id) ?? 'Consultation'),
                default => 'Completed transaction',
            },
            'isVerified' => $review->isVerified(),
        ];
    }

    /**
     * @param  iterable<int, Review>  $reviews
     * @return array{count: int, average: float|null}
     */
    public static function reviewSummary(iterable $reviews): array
    {
        $ratings = collect($reviews)->pluck('rating')->filter();

        return [
            'count' => $ratings->count(),
            'average' => $ratings->isEmpty() ? null : round((float) $ratings->avg(), 1),
        ];
    }

    private static function listingName(?int $serviceListingId): ?string
    {
        if ($serviceListingId === null) {
            return null;
        }

        $name = ServiceListing::query()->whereKey($serviceListingId)->value('name');

        return is_string($name) && $name !== '' ? $name : null;
    }

    private static function consultationTitle(int $consultationTypeId): ?string
    {
        $title = ConsultationType::query()->whereKey($consultationTypeId)->value('title');

        return is_string($title) && $title !== '' ? $title : null;
    }

    private static function providerProfileName(int $providerAccountId): ?string
    {
        $name = ProviderProfile::query()
            ->where('provider_account_id', $providerAccountId)
            ->value('name');

        return is_string($name) && $name !== '' ? $name : null;
    }

    /**
     * @return array<string, mixed>
     */
    public static function attachment(Attachment $attachment): array
    {
        return [
            'id' => (string) $attachment->id,
            'name' => $attachment->original_name,
            'mimeType' => $attachment->mime_type,
            'sizeLabel' => $attachment->sizeLabel(),
            'isImage' => $attachment->isImage(),
            'downloadUrl' => route('attachments.download', $attachment),
            'inlineUrl' => $attachment->isImage()
                ? route('attachments.download', $attachment).'?inline=1'
                : null,
        ];
    }

    /**
     * @return array<string, mixed>
     */
    public static function flightBooking(FlightBooking $booking): array
    {
        $providerName = null;

        if ($booking->providerAccount !== null) {
            $profile = $booking->providerAccount->profile;

            if ($profile !== null) {
                $providerName = $profile->name;
            }
        }

        $passengerNames = [];

        foreach ((array) ($booking->passenger_details ?? []) as $detail) {
            if (is_array($detail)) {
                $passengerNames[] = trim(
                    (string) ($detail['given_name'] ?? '').' '.(string) ($detail['family_name'] ?? ''),
                );
            }
        }

        $snapshot = $booking->offer_snapshot ?? [];

        return [
            'id' => (string) $booking->id,
            'reference' => $booking->reference,
            'duffelOrderId' => $booking->duffel_order_id,
            'duffelBookingReference' => $booking->duffel_booking_reference,
            'cardBrand' => $booking->card_brand,
            'cardLast4Digits' => $booking->card_last_4_digits,
            'status' => $booking->status,
            'origin' => $booking->origin,
            'destination' => $booking->destination,
            'departureDate' => $booking->departure_date?->format('Y-m-d'),
            'returnDate' => $booking->return_date?->format('Y-m-d'),
            'passengersCount' => $booking->passengers_count,
            'cabinClass' => $booking->cabin_class,
            'totalAmount' => $booking->total_amount !== null ? (string) $booking->total_amount : null,
            'totalCurrency' => $booking->total_currency,
            'refundAmount' => $booking->refund_amount !== null ? (string) $booking->refund_amount : null,
            'refundCurrency' => $booking->refund_currency,
            'cancelledAtLabel' => $booking->cancelled_at?->format('j M Y, H:i'),
            'providerName' => $providerName,
            'customerName' => $booking->customer?->name,
            'bookedByName' => $booking->bookedBy?->name,
            'slices' => is_array($snapshot['slices'] ?? null) ? $snapshot['slices'] : [],
            'passengerNames' => $passengerNames,
            'failureReason' => $booking->failure_reason,
            'createdAtLabel' => $booking->created_at?->format('j M Y, H:i') ?? '',
            'confirmedAtLabel' => $booking->confirmed_at?->format('j M Y, H:i'),
        ];
    }

    /**
     * @return array<string, mixed>
     */
    public static function payout(PayoutRecord $payout): array
    {
        $providerName = null;

        if ($payout->providerAccount !== null) {
            $profile = $payout->providerAccount->profile;

            if ($profile !== null) {
                $providerName = $profile->name;
            }
        }

        return [
            'id' => (string) $payout->id,
            'providerAccountId' => (string) $payout->provider_account_id,
            'providerName' => $providerName ?? 'Provider #'.$payout->provider_account_id,
            'amount' => (float) $payout->amount,
            'currency' => $payout->currency,
            'status' => $payout->status,
            'gateway' => $payout->gateway,
            'gatewayReference' => $payout->gateway_reference,
            'paidAtLabel' => $payout->paid_at?->format('j M Y, H:i'),
            'createdAtLabel' => $payout->created_at?->format('j M Y, H:i') ?? '',
        ];
    }

    /**
     * @return array<string, mixed>
     */
    public static function hotelBooking(HotelBooking $booking): array
    {
        $guestNames = [];
        $details = $booking->guest_details ?? [];
        $guests = is_array($details['guests'] ?? null) ? $details['guests'] : [];

        foreach ($guests as $guest) {
            if (is_array($guest)) {
                $guestNames[] = trim(
                    (string) ($guest['given_name'] ?? '').' '.(string) ($guest['family_name'] ?? ''),
                );
            }
        }

        return [
            'id' => (string) $booking->id,
            'reference' => $booking->reference,
            'duffelBookingId' => $booking->duffel_booking_id,
            'status' => $booking->status,
            'accommodationName' => $booking->accommodation_name,
            'accommodation' => $booking->accommodation_snapshot,
            'rate' => $booking->rate_snapshot,
            'checkInDate' => $booking->check_in_date?->format('Y-m-d'),
            'checkOutDate' => $booking->check_out_date?->format('Y-m-d'),
            'roomsCount' => $booking->rooms_count,
            'guestsCount' => $booking->guests_count,
            'guestNames' => $guestNames,
            'specialRequests' => $booking->special_requests,
            'keyCollection' => $booking->key_collection,
            'totalAmount' => $booking->total_amount !== null ? (string) $booking->total_amount : null,
            'totalCurrency' => $booking->total_currency,
            'refundAmount' => $booking->refund_amount !== null ? (string) $booking->refund_amount : null,
            'refundCurrency' => $booking->refund_currency,
            'cardBrand' => $booking->card_brand,
            'cardLast4Digits' => $booking->card_last_4_digits,
            'providerName' => self::providerProfileName($booking->provider_account_id ?? 0),
            'customerName' => $booking->customer?->name,
            'bookedByName' => $booking->bookedBy?->name,
            'failureReason' => $booking->failure_reason,
            'createdAtLabel' => $booking->created_at?->format('j M Y, H:i') ?? '',
            'confirmedAtLabel' => $booking->confirmed_at?->format('j M Y, H:i'),
            'cancelledAtLabel' => $booking->cancelled_at?->format('j M Y, H:i'),
        ];
    }

    /**
     * @return array<string, mixed>
     */
    public static function auditEvent(AuditEvent $event): array
    {
        $subjectLabel = $event->metadata['subject_label'] ?? ($event->subject_type ? class_basename($event->subject_type).' #'.$event->subject_id : 'Platform');

        return [
            'id' => (string) $event->id,
            'actorName' => $event->actor_user_id !== null ? $event->actor->name : 'System',
            'action' => $event->action,
            'subjectLabel' => is_string($subjectLabel) ? $subjectLabel : 'Platform',
            'createdAtLabel' => $event->created_at?->format('j M Y, H:i') ?? '',
        ];
    }
}
