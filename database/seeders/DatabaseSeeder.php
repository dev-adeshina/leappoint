<?php

namespace Database\Seeders;

use App\Models\Appointment;
use App\Models\AppointmentStatusHistory;
use App\Models\AuditEvent;
use App\Models\CaseMilestone;
use App\Models\CaseNote;
use App\Models\ConsultationAvailability;
use App\Models\ConsultationType;
use App\Models\Conversation;
use App\Models\ConversationParticipant;
use App\Models\Inquiry;
use App\Models\ProviderAccount;
use App\Models\ProviderApplication;
use App\Models\ProviderClient;
use App\Models\ProviderMember;
use App\Models\ProviderProfile;
use App\Models\Quote;
use App\Models\ServiceCategory;
use App\Models\ServiceListing;
use App\Models\ServiceOrder;
use App\Models\ServiceOrderStatusHistory;
use App\Models\SupportCase;
use App\Models\User;
use App\Models\WorkflowTemplate;
use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\Hash;

/**
 * Demo marketplace data mirroring the Phase 1 UI prototype mocks.
 *
 * Seeded accounts (local development only, password: "password"):
 *  - admin@example.com          (platform admin)
 *  - ADMIN_EMAIL account        (platform admin, when ADMIN_EMAIL and
 *                               ADMIN_PASSWORD are set in .env)
 *  - amara@example.com          (customer)
 *  - elena@meridian.example     (Meridian provider owner)
 */
class DatabaseSeeder extends Seeder
{
    public function run(): void
    {
        $categories = $this->seedCategories();

        $admin = $this->makeUser('Support Agent', 'admin@example.com', User::ROLE_ADMIN);
        $this->seedConfiguredAdmin();
        $amara = $this->makeUser('Amara Okafor', 'amara@example.com', User::ROLE_CUSTOMER);
        $priya = $this->makeUser('Priya Shah', 'priya@example.com', User::ROLE_CUSTOMER);
        $tomasz = $this->makeUser('Tomasz Nowak', 'tomasz@example.com', User::ROLE_CUSTOMER);

        $meridian = $this->makeProvider(
            ownerName: 'Elena Morris',
            ownerEmail: 'elena@meridian.example',
            type: 'consultant',
            profile: [
                'name' => 'Meridian Study Advisors',
                'description' => 'Independent education consultancy helping students choose programmes and prepare applications end to end.',
                'location' => 'London, United Kingdom',
                'operating_hours' => 'Mon-Fri, 9:00-17:30',
                'destinations' => ['United Kingdom', 'Canada', 'Australia'],
                'languages' => ['English', 'French'],
            ],
            reviewer: $admin,
        );
        $northbridge = $this->makeProvider(
            ownerName: 'Imran Sheikh',
            ownerEmail: 'imran@northbridge.example',
            type: 'travel_agent',
            profile: [
                'name' => 'NorthBridge Travel & Visas',
                'description' => 'Travel agency covering visitor visas, family travel and complete trip planning for leisure and business travellers.',
                'location' => 'Manchester, United Kingdom',
                'operating_hours' => 'Mon-Sat, 9:00-18:00',
                'destinations' => ['United States', 'Schengen area', 'UAE'],
                'languages' => ['English', 'Urdu'],
            ],
            reviewer: $admin,
        );
        $atlas = $this->makeProvider(
            ownerName: 'Kasia Zielinska',
            ownerEmail: 'kasia@atlas.example',
            type: 'tourism_agency',
            profile: [
                'name' => 'Atlas Tourism Consultants',
                'description' => 'Tourism consultancy focused on seasonal work, cultural exchange and group travel arrangements.',
                'location' => 'Edinburgh, United Kingdom',
                'operating_hours' => 'Mon-Fri, 10:00-16:00',
                'destinations' => ['United Kingdom', 'New Zealand', 'Ireland'],
                'languages' => ['English', 'Polish'],
            ],
            reviewer: $admin,
        );

        $this->seedListings($meridian, $northbridge, $atlas, $categories);
        $this->seedCases($amara, $priya, $tomasz, $meridian, $northbridge, $atlas, $categories);
        $this->seedConsultationsAndMessages($amara, $priya, $tomasz, $meridian, $northbridge, $atlas);
        $this->seedAdminData($admin, $amara, $priya, $meridian);
    }

    private function makeUser(string $name, string $email, string $role): User
    {
        return User::query()->updateOrCreate(
            ['email' => $email],
            [
                'name' => $name,
                'password' => Hash::make('password'),
                'role' => $role,
                'status' => User::STATUS_ACTIVE,
                'email_verified_at' => now(),
            ],
        );
    }

    /**
     * Provision the configured administrator account (ADMIN_EMAIL /
     * ADMIN_PASSWORD) when set, e.g. in production .env. The password is
     * only ever stored hashed; without both variables this is a no-op and
     * only the demo accounts above are seeded.
     */
    private function seedConfiguredAdmin(): void
    {
        $email = env('ADMIN_EMAIL');
        $password = env('ADMIN_PASSWORD');

        if (! is_string($email) || trim($email) === '' || ! is_string($password) || $password === '') {
            return;
        }

        User::query()->updateOrCreate(
            ['email' => strtolower(trim($email))],
            [
                'name' => 'Administrator',
                'password' => Hash::make($password),
                'role' => User::ROLE_ADMIN,
                'status' => User::STATUS_ACTIVE,
                'email_verified_at' => now(),
            ],
        );
    }

    /**
     * @return array<string, ServiceCategory>
     */
    private function seedCategories(): array
    {
        $definitions = [
            'student-visa' => ['Student visa', 'Applications, admissions guidance and pre-departure support.'],
            'work-visa' => ['Work visa', 'Employer-sponsored and independent work routes.'],
            'tourist-visa' => ['Tourist visa', 'Visitor applications and travel planning assistance.'],
            'business-visa' => ['Business visa', 'Business visitor and entrepreneur routes.'],
            'travel-services' => ['Travel services', 'Itineraries, bookings and on-trip support.'],
        ];

        $categories = [];

        foreach ($definitions as $slug => [$name, $description]) {
            $categories[$slug] = ServiceCategory::query()->updateOrCreate(
                ['slug' => $slug],
                ['name' => $name, 'description' => $description, 'status' => 'active'],
            );
        }

        return $categories;
    }

    /**
     * @param  array{name: string, description: string, location: string, operating_hours: string, destinations: array<int, string>, languages: array<int, string>}  $profile
     */
    private function makeProvider(
        string $ownerName,
        string $ownerEmail,
        string $type,
        array $profile,
        User $reviewer,
    ): ProviderAccount {
        $owner = $this->makeUser($ownerName, $ownerEmail, User::ROLE_CUSTOMER);

        $account = ProviderAccount::query()->updateOrCreate(
            ['owner_user_id' => $owner->id],
            ['provider_type' => $type, 'status' => ProviderAccount::STATUS_APPROVED],
        );

        ProviderProfile::query()->updateOrCreate(
            ['provider_account_id' => $account->id],
            [...$profile, 'is_public' => true],
        );

        ProviderMember::query()->updateOrCreate(
            ['provider_account_id' => $account->id, 'user_id' => $owner->id],
            ['role' => ProviderMember::ROLE_OWNER, 'status' => 'active'],
        );

        ProviderApplication::query()->updateOrCreate(
            ['business_name' => $profile['name']],
            [
                'applicant_user_id' => $owner->id,
                'provider_account_id' => $account->id,
                'provider_type' => $type,
                'contact_name' => $ownerName,
                'email' => $ownerEmail,
                'location' => $profile['location'],
                'destinations' => $profile['destinations'],
                'languages' => $profile['languages'],
                'hours' => $profile['operating_hours'],
                'services_summary' => $profile['description'],
                'status' => ProviderApplication::STATUS_APPROVED,
                'reviewed_by' => $reviewer->id,
                'reviewed_at' => now(),
            ],
        );

        return $account;
    }

    /**
     * @param  array<string, ServiceCategory>  $categories
     * @return array<string, ServiceListing>
     */
    private function seedListings(
        ProviderAccount $meridian,
        ProviderAccount $northbridge,
        ProviderAccount $atlas,
        array $categories,
    ): array {
        $definitions = [
            'student-uk-full' => [
                'account' => $meridian,
                'category' => 'student-visa',
                'name' => 'UK student visa — full application support',
                'short_description' => 'Programme shortlist, university application checks, and guided preparation of your UK student visa application.',
                'deliverables' => ['Course and institution shortlist review', 'Document checklist tailored to your case', 'Application form review before submission', 'Interview preparation session'],
                'prerequisites' => ['Confirmed or anticipated offer from a licensed institution', 'Valid passport'],
                'destinations' => ['United Kingdom'],
                'languages' => ['English', 'French'],
                'pricing_method' => ServiceListing::PRICING_BOTH,
                'price' => 850.00,
                'currency' => 'GBP',
                'estimated_duration' => '6-10 weeks (estimate)',
                'terms' => 'Fixed fee quoted before work begins. Rescheduling of appointments is free up to 24 hours before.',
            ],
            'student-ca-advice' => [
                'account' => $meridian,
                'category' => 'student-visa',
                'name' => 'Canada study permit — advice package',
                'short_description' => 'Assessment of your study plan, proof-of-funds requirements and study permit application readiness.',
                'deliverables' => ['Eligibility and readiness assessment', 'Proof-of-funds guidance', 'Study plan outline and review'],
                'prerequisites' => ['Letter of acceptance', 'Academic transcripts'],
                'destinations' => ['Canada'],
                'languages' => ['English', 'French'],
                'pricing_method' => ServiceListing::PRICING_FIXED,
                'price' => 450.00,
                'currency' => 'GBP',
                'estimated_duration' => '3-5 weeks (estimate)',
                'terms' => 'Fixed fee. No outcome is guaranteed — the decision rests with the authorities.',
            ],
            'tourist-us' => [
                'account' => $northbridge,
                'category' => 'tourist-visa',
                'name' => 'US visitor visa application assistance',
                'short_description' => 'We prepare and review your visitor visa application and help you get ready for the embassy interview.',
                'deliverables' => ['Application form completion support', 'Supporting documents checklist', 'Interview preparation'],
                'prerequisites' => ['Valid passport', 'Travel history details'],
                'destinations' => ['United States'],
                'languages' => ['English', 'Urdu'],
                'pricing_method' => ServiceListing::PRICING_FIXED,
                'price' => 295.00,
                'currency' => 'GBP',
                'estimated_duration' => '2-4 weeks (estimate)',
                'terms' => 'Embassy fees are paid separately at cost. Refund policy shown before payment.',
            ],
            'tourist-schengen' => [
                'account' => $northbridge,
                'category' => 'tourist-visa',
                'name' => 'Schengen tourist visa — trip documents',
                'short_description' => 'Complete document pack for a Schengen tourist visa: itinerary, insurance guidance and application review.',
                'deliverables' => ['Day-by-day itinerary', 'Accommodation and insurance guidance', 'Application review'],
                'prerequisites' => ['Travel dates', 'Passport'],
                'destinations' => ['Schengen area'],
                'languages' => ['English', 'Urdu'],
                'pricing_method' => ServiceListing::PRICING_QUOTE,
                'price' => null,
                'currency' => 'GBP',
                'estimated_duration' => '2-3 weeks (estimate)',
                'terms' => 'Priced by quote after an initial inquiry, confirmed before any payment.',
            ],
            'seasonal-uk' => [
                'account' => $atlas,
                'category' => 'work-visa',
                'name' => 'UK seasonal worker route — employer matching',
                'short_description' => 'Matching workers with approved seasonal employers and guiding the visa application after a licence sponsor is confirmed.',
                'deliverables' => ['Employer matching where places are available', 'Certificate of sponsorship checks', 'Visa application guidance'],
                'prerequisites' => ['Right to work in the UK after approval', 'Relevant experience'],
                'destinations' => ['United Kingdom'],
                'languages' => ['English', 'Polish'],
                'pricing_method' => ServiceListing::PRICING_QUOTE,
                'price' => null,
                'currency' => 'GBP',
                'estimated_duration' => '8-12 weeks (estimate)',
                'terms' => 'Quote before commitment. Places depend on employer availability.',
            ],
            'trip-planning' => [
                'account' => $northbridge,
                'category' => 'travel-services',
                'name' => 'Family trip planning and bookings',
                'short_description' => 'We build the itinerary and can book flights and hotels on your behalf using the platform booking tools.',
                'deliverables' => ['Tailored itinerary', 'Flight and hotel options compared', 'Booking confirmations shared in your account'],
                'prerequisites' => ['Destination preferences', 'Travel dates'],
                'destinations' => ['Worldwide'],
                'languages' => ['English', 'Urdu'],
                'pricing_method' => ServiceListing::PRICING_BOTH,
                'price' => 120.00,
                'currency' => 'GBP',
                'estimated_duration' => '1-2 weeks (estimate)',
                'terms' => 'Planning fee from the stated price; supplier booking terms apply to the travel itself.',
            ],
        ];

        $listings = [];

        foreach ($definitions as $key => $definition) {
            $account = $definition['account'];
            unset($definition['account']);
            $category = $definition['category'];
            unset($definition['category']);

            $listings[$key] = ServiceListing::query()->updateOrCreate(
                ['provider_account_id' => $account->id, 'name' => $definition['name']],
                [
                    ...$definition,
                    'description' => $definition['short_description'],
                    'service_category_id' => $categories[$category]->id,
                    'status' => ServiceListing::STATUS_PUBLISHED,
                ],
            );
        }

        return $listings;
    }

    /**
     * @param  array<string, ServiceCategory>  $categories
     */
    private function seedCases(
        User $amara,
        User $priya,
        User $tomasz,
        ProviderAccount $meridian,
        ProviderAccount $northbridge,
        ProviderAccount $atlas,
        array $categories,
    ): void {
        $studentUk = ServiceListing::query()
            ->where('provider_account_id', $meridian->id)
            ->where('name', 'like', 'UK student visa%')
            ->firstOrFail();
        $canadaAdvice = ServiceListing::query()
            ->where('name', 'like', 'Canada study permit%')
            ->firstOrFail();
        $usVisitor = ServiceListing::query()
            ->where('name', 'like', 'US visitor visa%')
            ->firstOrFail();
        $seasonal = ServiceListing::query()
            ->where('provider_account_id', $atlas->id)
            ->where('name', 'like', 'UK seasonal worker%')
            ->firstOrFail();

        // Student-visa workflow template (provider-owned copy for Meridian).
        $template = WorkflowTemplate::query()->updateOrCreate(
            ['provider_account_id' => $meridian->id, 'name' => 'Student visa — standard route'],
            ['service_category_id' => $categories['student-visa']->id, 'status' => 'active'],
        );

        $templateSteps = [
            ['School application submitted', 'provider'],
            ['School application accepted', 'external_institution'],
            ['Admission letter received', 'provider'],
            ['Visa application preparation', 'provider'],
            ['Financial documents needed', 'customer'],
            ['Visa application submitted', 'provider'],
            ['Waiting for a decision', 'external_authority'],
            ['Decision received', 'external_authority'],
        ];

        $templateMilestones = [];

        foreach ($templateSteps as $index => [$name, $party]) {
            $templateMilestones[$name] = $template->milestones()->updateOrCreate(
                ['name' => $name],
                ['sequence' => $index + 1, 'responsible_party' => $party, 'is_required' => true],
            );
        }

        // Amara's student case (LP-2026-1001) — waiting for customer documents.
        $inquiry = Inquiry::query()->updateOrCreate(
            ['reference' => 'INQ-2026-1042'],
            [
                'customer_user_id' => $amara->id,
                'provider_account_id' => $meridian->id,
                'service_listing_id' => $studentUk->id,
                'subject' => 'September intake — documents question',
                'message' => 'Hello, I have an offer for the September intake. Could you confirm whether my sponsor documents need to be translated if they are not in English?',
                'status' => Inquiry::STATUS_CONVERTED,
            ],
        );

        $order = ServiceOrder::query()->updateOrCreate(
            ['order_number' => 'LP-2026-1001'],
            [
                'customer_user_id' => $amara->id,
                'provider_account_id' => $meridian->id,
                'service_listing_id' => $studentUk->id,
                'inquiry_id' => $inquiry->id,
                'status' => ServiceOrder::STATUS_WAITING_FOR_CUSTOMER,
                'amount' => 850.00,
                'currency' => 'GBP',
            ],
        );

        $caseSteps = [
            ['School application submitted', CaseMilestone::STATE_COMPLETED, 'customer', null, null, 'provider'],
            ['School application accepted', CaseMilestone::STATE_COMPLETED, 'customer', null, null, 'external_institution'],
            ['Admission letter received', CaseMilestone::STATE_COMPLETED, 'customer', null, null, 'provider'],
            ['Visa application preparation', CaseMilestone::STATE_IN_PROGRESS, 'customer', null, null, 'provider'],
            ['Financial documents needed', CaseMilestone::STATE_WAITING_FOR_YOU, 'customer', 'Upload sponsor bank statements covering the last 6 months.', 'Estimate: by 9 Dec 2026', 'customer'],
            ['Visa application submitted', CaseMilestone::STATE_NOT_STARTED, 'customer', null, null, 'provider'],
            ['Waiting for a decision', CaseMilestone::STATE_NOT_STARTED, 'customer', null, null, 'external_authority'],
            ['Decision received', CaseMilestone::STATE_NOT_STARTED, 'customer', null, null, 'external_authority'],
        ];

        foreach ($caseSteps as $index => [$name, $state, $visibility, $action, $dueLabel, $party]) {
            $templateMilestone = $templateMilestones[$name] ?? null;

            $order->milestones()->updateOrCreate(
                ['name' => $name],
                [
                    'workflow_template_milestone_id' => $templateMilestone?->id,
                    'sequence' => $index + 1,
                    'state' => $state,
                    'responsible_party' => $party,
                    'visibility' => $visibility,
                    'customer_action_required' => $action,
                    'due_estimate_label' => $dueLabel,
                ],
            );
        }

        // Internal-only milestone (never customer-visible).
        $order->milestones()->updateOrCreate(
            ['name' => 'Internal: chase university finance office'],
            [
                'sequence' => 9,
                'state' => CaseMilestone::STATE_BLOCKED,
                'responsible_party' => 'provider',
                'visibility' => CaseMilestone::VISIBILITY_INTERNAL,
                'description' => 'Internal follow-up note — never shown to the customer.',
            ],
        );

        ServiceOrderStatusHistory::query()->updateOrCreate(
            ['service_order_id' => $order->id, 'status' => ServiceOrder::STATUS_WAITING_FOR_CUSTOMER],
            ['changed_by' => $meridian->owner->id, 'note' => 'Waiting for sponsor bank statements.'],
        );

        // Customer-visible update + internal note feeds for LP-2026-1001.
        $customerNote = $order->notes()->updateOrCreate(
            ['body' => 'Your admission letter has been received and checked — that milestone is now complete.'],
            ['author_user_id' => $meridian->owner->id, 'visibility' => CaseNote::VISIBILITY_CUSTOMER],
        );
        $customerNote->forceFill(['created_at' => '2026-12-02 10:05:00', 'updated_at' => '2026-12-02 10:05:00'])->save();

        $internalNote = $order->notes()->updateOrCreate(
            ['body' => 'Chase the university finance office tomorrow; the customer does not need to act on this.'],
            ['author_user_id' => $meridian->owner->id, 'visibility' => CaseNote::VISIBILITY_INTERNAL],
        );
        $internalNote->forceFill(['created_at' => '2026-12-05 09:00:00', 'updated_at' => '2026-12-05 09:00:00'])->save();

        // Priya's US visitor quote + Tomasz's converted seasonal inquiry.
        $priyaInquiry = Inquiry::query()->updateOrCreate(
            ['reference' => 'INQ-2026-1038'],
            [
                'customer_user_id' => $priya->id,
                'provider_account_id' => $northbridge->id,
                'service_listing_id' => $usVisitor->id,
                'subject' => 'Visa refusal history',
                'message' => 'I was refused a visitor visa in 2023 but have since travelled to several countries. Can you still help prepare a new application?',
                'status' => Inquiry::STATUS_QUOTE_SENT,
            ],
        );

        Quote::query()->updateOrCreate(
            ['inquiry_id' => $priyaInquiry->id],
            [
                'provider_account_id' => $northbridge->id,
                'customer_user_id' => $priya->id,
                'amount' => 295.00,
                'currency' => 'GBP',
                'terms' => 'Fixed fee for application preparation and interview coaching. Embassy fees paid separately at cost.',
                'status' => Quote::STATUS_SENT,
            ],
        );

        $tomaszInquiry = Inquiry::query()->updateOrCreate(
            ['reference' => 'INQ-2026-1031'],
            [
                'customer_user_id' => $tomasz->id,
                'provider_account_id' => $atlas->id,
                'service_listing_id' => $seasonal->id,
                'subject' => 'Seasonal work availability',
                'message' => 'Do you currently have seasonal placements in agriculture for next spring? I have two seasons of experience.',
                'status' => Inquiry::STATUS_CONVERTED,
            ],
        );

        $quote = Quote::query()->updateOrCreate(
            ['inquiry_id' => $tomaszInquiry->id],
            [
                'provider_account_id' => $atlas->id,
                'customer_user_id' => $tomasz->id,
                'amount' => 620.00,
                'currency' => 'GBP',
                'terms' => 'Employer matching plus visa guidance. No placement is guaranteed; fee staged per the agreement.',
                'status' => Quote::STATUS_ACCEPTED,
            ],
        );

        ServiceOrder::query()->updateOrCreate(
            ['order_number' => 'LP-2026-1003'],
            [
                'customer_user_id' => $tomasz->id,
                'provider_account_id' => $atlas->id,
                'service_listing_id' => $seasonal->id,
                'quote_id' => $quote->id,
                'inquiry_id' => $tomaszInquiry->id,
                'status' => ServiceOrder::STATUS_QUOTE_SENT,
                'amount' => 620.00,
                'currency' => 'GBP',
            ],
        );

        // Priya's completed Canada advice package.
        ServiceOrder::query()->updateOrCreate(
            ['order_number' => 'LP-2026-1004'],
            [
                'customer_user_id' => $priya->id,
                'provider_account_id' => $meridian->id,
                'service_listing_id' => $canadaAdvice->id,
                'status' => ServiceOrder::STATUS_COMPLETED,
                'amount' => 450.00,
                'currency' => 'GBP',
            ],
        );
    }

    private function seedConsultationsAndMessages(
        User $amara,
        User $priya,
        User $tomasz,
        ProviderAccount $meridian,
        ProviderAccount $northbridge,
        ProviderAccount $atlas,
    ): void {
        $elena = $meridian->owner;
        $imran = $northbridge->owner;

        $meridian60 = ConsultationType::query()->updateOrCreate(
            ['provider_account_id' => $meridian->id, 'title' => 'Student visa strategy consultation'],
            [
                'description' => 'A 60-minute working session: your options, realistic timelines and the documents you will need.',
                'is_free' => false,
                'duration_minutes' => 60,
                'price' => 75.00,
                'currency' => 'GBP',
                'format' => ConsultationType::FORMAT_ONLINE,
                'timezone' => 'Europe/London',
                'lead_time_minutes' => 60,
                'buffer_minutes' => 15,
                'booking_window_days' => 30,
                'cancellation_terms' => 'Free rescheduling up to 24 hours before.',
                'preparation_info' => 'Have your passport and any offer letters ready.',
                'auto_confirm' => false,
                'status' => 'active',
            ],
        );

        $freeIntro = ConsultationType::query()->updateOrCreate(
            ['provider_account_id' => $meridian->id, 'title' => 'Free introductory call'],
            [
                'description' => 'A short call to see whether we are the right fit for your study plans. No obligation.',
                'is_free' => true,
                'duration_minutes' => 20,
                'price' => null,
                'currency' => 'GBP',
                'format' => ConsultationType::FORMAT_PHONE,
                'timezone' => 'Europe/London',
                'lead_time_minutes' => 30,
                'buffer_minutes' => 5,
                'booking_window_days' => 14,
                'cancellation_terms' => 'Cancel any time before the call.',
                'preparation_info' => 'Just yourself and your questions.',
                'auto_confirm' => true,
                'status' => 'active',
            ],
        );

        $northbridge45 = ConsultationType::query()->updateOrCreate(
            ['provider_account_id' => $northbridge->id, 'title' => 'Visitor visa readiness review'],
            [
                'description' => 'We review your travel history and documents and tell you what to fix before applying.',
                'is_free' => false,
                'duration_minutes' => 45,
                'price' => 50.00,
                'currency' => 'GBP',
                'format' => ConsultationType::FORMAT_ONLINE,
                'timezone' => 'Europe/London',
                'lead_time_minutes' => 60,
                'buffer_minutes' => 10,
                'booking_window_days' => 30,
                'cancellation_terms' => 'Free rescheduling up to 24 hours before.',
                'preparation_info' => 'Bring your passport and any previous visa decisions.',
                'auto_confirm' => false,
                'status' => 'active',
            ],
        );

        $atlasSeasonal = ConsultationType::query()->updateOrCreate(
            ['provider_account_id' => $atlas->id, 'title' => 'Seasonal work route introduction'],
            [
                'description' => 'An introduction to seasonal routes and current availability.',
                'is_free' => true,
                'duration_minutes' => 45,
                'price' => null,
                'currency' => 'GBP',
                'format' => ConsultationType::FORMAT_IN_PERSON,
                'timezone' => 'Europe/London',
                'lead_time_minutes' => 120,
                'buffer_minutes' => 10,
                'booking_window_days' => 21,
                'cancellation_terms' => 'Cancel any time before the appointment.',
                'preparation_info' => 'Bring ID and any relevant experience certificates.',
                'auto_confirm' => false,
                'status' => 'active',
            ],
        );

        $availabilityByType = [
            $meridian60->id => [2, 3, 4],
            $freeIntro->id => [2, 3],
            $northbridge45->id => [4, 5],
            $atlasSeasonal->id => [1],
        ];

        foreach ($availabilityByType as $typeId => $days) {
            foreach ($days as $dayOfWeek) {
                ConsultationAvailability::query()->updateOrCreate(
                    ['consultation_type_id' => $typeId, 'day_of_week' => $dayOfWeek],
                    ['specific_date' => null, 'start_time' => '09:00:00', 'end_time' => '17:00:00', 'timezone' => 'Europe/London', 'is_active' => true],
                );
            }
        }

        $apt1 = Appointment::query()->updateOrCreate(
            ['appointment_number' => 'APT-2026-2001'],
            [
                'consultation_type_id' => $meridian60->id,
                'provider_account_id' => $meridian->id,
                'customer_user_id' => $amara->id,
                'starts_at' => '2026-12-09 10:00:00',
                'ends_at' => '2026-12-09 11:00:00',
                'timezone' => 'Europe/London',
                'status' => Appointment::STATUS_CONFIRMED,
            ],
        );
        AppointmentStatusHistory::query()->updateOrCreate(
            ['appointment_id' => $apt1->id, 'status' => Appointment::STATUS_CONFIRMED],
            ['changed_by' => $elena->id, 'note' => 'Confirmed after payment (prototype seed).'],
        );

        Appointment::query()->updateOrCreate(
            ['appointment_number' => 'APT-2026-2002'],
            [
                'consultation_type_id' => $northbridge45->id,
                'provider_account_id' => $northbridge->id,
                'customer_user_id' => $amara->id,
                'starts_at' => '2026-12-11 14:30:00',
                'ends_at' => '2026-12-11 15:15:00',
                'timezone' => 'Europe/London',
                'status' => Appointment::STATUS_AWAITING_PAYMENT,
            ],
        );

        Appointment::query()->updateOrCreate(
            ['appointment_number' => 'APT-2026-2003'],
            [
                'consultation_type_id' => $freeIntro->id,
                'provider_account_id' => $meridian->id,
                'customer_user_id' => $priya->id,
                'starts_at' => '2026-12-05 09:20:00',
                'ends_at' => '2026-12-05 09:40:00',
                'timezone' => 'Europe/London',
                'status' => Appointment::STATUS_COMPLETED,
            ],
        );

        Appointment::query()->updateOrCreate(
            ['appointment_number' => 'APT-2026-2004'],
            [
                'consultation_type_id' => $atlasSeasonal->id,
                'provider_account_id' => $atlas->id,
                'customer_user_id' => $tomasz->id,
                'starts_at' => '2026-12-08 11:00:00',
                'ends_at' => '2026-12-08 11:45:00',
                'timezone' => 'Europe/London',
                'status' => Appointment::STATUS_REQUESTED,
            ],
        );

        $order1001 = ServiceOrder::query()->where('order_number', 'LP-2026-1001')->firstOrFail();
        $inquiry1038 = Inquiry::query()->where('reference', 'INQ-2026-1038')->firstOrFail();

        $addMessage = function (Conversation $conversation, User $sender, string $body, string $at): void {
            $message = $conversation->messages()->updateOrCreate(
                ['sender_user_id' => $sender->id, 'body' => $body],
                [],
            );
            $message->forceFill(['created_at' => $at, 'updated_at' => $at])->save();
        };

        $orderConversation = Conversation::query()->updateOrCreate(
            ['context_type' => ServiceOrder::class, 'context_id' => $order1001->id],
            [],
        );
        ConversationParticipant::query()->updateOrCreate(
            ['conversation_id' => $orderConversation->id, 'user_id' => $amara->id],
            ['last_read_at' => '2026-12-02 09:00:00'],
        );
        ConversationParticipant::query()->updateOrCreate(
            ['conversation_id' => $orderConversation->id, 'user_id' => $elena->id],
            ['last_read_at' => '2026-12-05 10:00:00'],
        );
        $addMessage($orderConversation, $elena, 'Hello Amara, your admission letter has been received and checked. We have marked that milestone complete.', '2026-12-02 10:05:00');
        $addMessage($orderConversation, $elena, 'Next step: could you upload your sponsor bank statements covering the last 6 months? This is the waiting-for-you step on your tracker.', '2026-12-05 09:12:00');
        $addMessage($orderConversation, $amara, 'Thank you — I will upload the bank statements this evening.', '2026-12-05 14:20:00');

        $inquiryConversation = Conversation::query()->updateOrCreate(
            ['context_type' => Inquiry::class, 'context_id' => $inquiry1038->id],
            [],
        );
        ConversationParticipant::query()->updateOrCreate(
            ['conversation_id' => $inquiryConversation->id, 'user_id' => $priya->id],
            ['last_read_at' => null],
        );
        ConversationParticipant::query()->updateOrCreate(
            ['conversation_id' => $inquiryConversation->id, 'user_id' => $imran->id],
            ['last_read_at' => '2026-11-28 00:00:00'],
        );
        $addMessage($inquiryConversation, $imran, 'Thanks for your inquiry. Could you confirm your travel dates and any previous visa decisions? With that we can prepare a quote.', '2026-11-28 11:15:00');

        $appointmentConversation = Conversation::query()->updateOrCreate(
            ['context_type' => Appointment::class, 'context_id' => $apt1->id],
            [],
        );
        ConversationParticipant::query()->updateOrCreate(
            ['conversation_id' => $appointmentConversation->id, 'user_id' => $amara->id],
            ['last_read_at' => '2026-12-09 12:00:00'],
        );
        ConversationParticipant::query()->updateOrCreate(
            ['conversation_id' => $appointmentConversation->id, 'user_id' => $elena->id],
            ['last_read_at' => '2026-12-09 12:00:00'],
        );
        $addMessage($appointmentConversation, $elena, 'Your consultation is confirmed for 9 Dec, 10:00 (Europe/London). The meeting link will appear in your appointment details.', '2026-12-04 16:40:00');
    }

    private function seedAdminData(User $admin, User $amara, User $priya, ProviderAccount $meridian): void
    {
        $order1001 = ServiceOrder::query()->where('order_number', 'LP-2026-1001')->firstOrFail();

        $case1 = SupportCase::query()->updateOrCreate(
            ['reference' => 'SUP-2026-3001'],
            [
                'opened_by_user_id' => $amara->id,
                'subject' => 'Customer reports a message was not received',
                'description' => 'The customer did not see the latest case update in messages.',
                'related_type' => ServiceOrder::class,
                'related_id' => $order1001->id,
                'status' => SupportCase::STATUS_OPEN,
            ],
        );
        $case1->replies()->updateOrCreate(
            ['body' => 'Thanks for reporting this — we are looking into it and will update you here. (Prototype thread.)'],
            ['author_user_id' => $admin->id],
        );

        $case2 = SupportCase::query()->updateOrCreate(
            ['reference' => 'SUP-2026-3002'],
            [
                'opened_by_user_id' => $priya->id,
                'subject' => 'Appointment reschedule request unclear',
                'related_type' => null,
                'related_id' => null,
                'status' => SupportCase::STATUS_RESOLVED,
            ],
        );
        $case2->replies()->updateOrCreate(
            ['body' => 'We confirmed the new time by email. (Prototype thread.)'],
            ['author_user_id' => $admin->id],
        );

        ProviderClient::query()->updateOrCreate(
            ['provider_account_id' => $meridian->id, 'email' => 'amara@example.com'],
            [
                'user_id' => $amara->id,
                'name' => 'Amara Okafor',
                'phone' => '+44 7000 000001',
                'location' => 'Lagos (relocating to London)',
                'notes' => 'September intake. Prefers in-app messages.',
            ],
        );
        ProviderClient::query()->updateOrCreate(
            ['provider_account_id' => $meridian->id, 'email' => 'priya@example.com'],
            [
                'user_id' => $priya->id,
                'name' => 'Priya Shah',
                'phone' => '+44 7000 000002',
                'location' => 'Leeds, United Kingdom',
                'notes' => 'Visitor visa readiness reviewed.',
            ],
        );

        AuditEvent::query()->updateOrCreate(
            ['action' => 'Seeded demo audit trail', 'subject_type' => ServiceOrder::class, 'subject_id' => $order1001->id],
            [
                'actor_user_id' => $admin->id,
                'metadata' => ['subject_label' => 'LP-2026-1001'],
            ],
        );
    }
}
