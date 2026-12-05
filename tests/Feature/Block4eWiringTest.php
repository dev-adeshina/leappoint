<?php

use App\Models\AuditEvent;
use App\Models\CaseMilestone;
use App\Models\Inquiry;
use App\Models\ProviderAccount;
use App\Models\ProviderApplication;
use App\Models\Quote;
use App\Models\ServiceOrder;
use App\Models\SupportCase;
use App\Models\User;
use Database\Seeders\DatabaseSeeder;
use Inertia\Testing\AssertableInertia as Assert;

test('admin approval creates the public profile membership and audit entry', function () {
    $admin = User::factory()->create(['role' => User::ROLE_ADMIN]);
    $applicant = User::factory()->create(['role' => User::ROLE_CUSTOMER]);
    $application = ProviderApplication::factory()->create([
        'applicant_user_id' => $applicant->id,
        'provider_account_id' => null,
        'business_name' => 'BrightPath Advisors',
        'provider_type' => 'consultant',
        'status' => ProviderApplication::STATUS_PENDING,
    ]);

    $this->actingAs($admin)
        ->post("/admin/provider-applications/{$application->id}/review", ['action' => 'approved'])
        ->assertRedirect();

    expect($application->fresh()->status)->toBe(ProviderApplication::STATUS_APPROVED);

    $account = ProviderAccount::query()->where('owner_user_id', $applicant->id)->firstOrFail();
    expect($account->status)->toBe(ProviderAccount::STATUS_APPROVED)
        ->and($account->profile->is_public)->toBeTrue()
        ->and($account->profile->name)->toBe('BrightPath Advisors')
        ->and($applicant->fresh()->hasApprovedProviderMembership())->toBeTrue()
        ->and(AuditEvent::query()->where('action', 'Approved provider application')->exists())->toBeTrue();
});

test('providers can send quotes and customers accepting creates an order with milestones', function () {
    $this->seed(DatabaseSeeder::class);

    $owner = User::where('email', 'elena@meridian.example')->firstOrFail();
    $amara = User::where('email', 'amara@example.com')->firstOrFail();
    $inquiry = Inquiry::where('reference', 'INQ-2026-1042')->firstOrFail();

    // Reset the seeded inquiry to a fresh quoteable state for this test.
    $inquiry->update(['status' => Inquiry::STATUS_AWAITING_PROVIDER]);

    $this->actingAs($owner)
        ->post("/provider/inquiries/{$inquiry->id}/quote", [
            'amount' => '900',
            'currency' => 'GBP',
            'terms' => 'Fixed fee including document review and interview preparation.',
        ])
        ->assertRedirect();

    expect($inquiry->fresh()->status)->toBe(Inquiry::STATUS_QUOTE_SENT);

    $quote = Quote::query()->where('inquiry_id', $inquiry->id)->latest('id')->firstOrFail();

    $this->actingAs($amara)
        ->post("/customer/quotes/{$quote->id}/accept", [])
        ->assertRedirect();

    $order = ServiceOrder::query()->where('quote_id', $quote->id)->firstOrFail();

    expect($quote->fresh()->status)->toBe(Quote::STATUS_ACCEPTED)
        ->and($inquiry->fresh()->status)->toBe(Inquiry::STATUS_CONVERTED)
        ->and($order->customer_user_id)->toBe($amara->id)
        ->and($order->milestones)->toHaveCount(8)
        ->and($order->status)->toBe(ServiceOrder::STATUS_AWAITING_PAYMENT)
        ->and($order->milestones->first()->state)->toBe(CaseMilestone::STATE_NOT_STARTED);
});

test('providers can create clients linked to customer accounts', function () {
    $this->seed(DatabaseSeeder::class);
    $owner = User::where('email', 'elena@meridian.example')->firstOrFail();
    $account = ProviderAccount::query()
        ->whereHas('profile', fn ($query) => $query->where('name', 'Meridian Study Advisors'))
        ->firstOrFail();

    $this->actingAs($owner)
        ->post('/provider/clients', [
            'providerAccountId' => (string) $account->id,
            'name' => 'Amara Okafor',
            'email' => 'amara@example.com',
            'location' => 'London, United Kingdom',
            'notes' => 'September intake.',
        ])
        ->assertRedirect();

    $this->assertDatabaseHas('provider_clients', [
        'provider_account_id' => $account->id,
        'email' => 'amara@example.com',
        'user_id' => User::where('email', 'amara@example.com')->value('id'),
    ]);
});

test('admins can suspend providers with an audit entry', function () {
    $this->seed(DatabaseSeeder::class);
    $admin = User::where('email', 'admin@example.com')->firstOrFail();
    $account = ProviderAccount::query()
        ->whereHas('profile', fn ($query) => $query->where('name', 'Atlas Tourism Consultants'))
        ->firstOrFail();

    $this->actingAs($admin)
        ->patch("/admin/providers/{$account->id}/status", ['status' => ProviderAccount::STATUS_SUSPENDED])
        ->assertRedirect();

    expect($account->fresh()->status)->toBe(ProviderAccount::STATUS_SUSPENDED)
        ->and(AuditEvent::query()->where('action', 'Suspended provider account')->exists())->toBeTrue();
});

test('support replies and resolution persist', function () {
    $this->seed(DatabaseSeeder::class);
    $admin = User::where('email', 'admin@example.com')->firstOrFail();
    $case = SupportCase::query()->where('reference', 'SUP-2026-3001')->firstOrFail();

    $this->actingAs($admin)
        ->post("/admin/support/{$case->id}/reply", ['body' => 'We have reproduced the issue and escalated it.'])
        ->assertRedirect();

    $this->actingAs($admin)
        ->patch("/admin/support/{$case->id}/status", ['status' => SupportCase::STATUS_RESOLVED])
        ->assertRedirect();

    expect($case->fresh()->status)->toBe(SupportCase::STATUS_RESOLVED)
        ->and($case->replies()->where('body', 'We have reproduced the issue and escalated it.')->exists())->toBeTrue();
});

test('applicants see their latest application status', function () {
    $applicant = User::factory()->create(['role' => User::ROLE_CUSTOMER]);
    ProviderApplication::factory()->create([
        'applicant_user_id' => $applicant->id,
        'business_name' => 'Status Check Advisors',
        'status' => ProviderApplication::STATUS_INFO_REQUESTED,
    ]);

    $this->actingAs($applicant)
        ->get('/provider-application')
        ->assertOk()
        ->assertInertia(fn (Assert $page) => $page
            ->component('public/provider-application')
            ->where('application.businessName', 'Status Check Advisors')
            ->where('application.status', 'info_requested'),
        );
});

test('team invitations create invited members', function () {
    $this->seed(DatabaseSeeder::class);
    $owner = User::where('email', 'elena@meridian.example')->firstOrFail();
    $account = ProviderAccount::query()
        ->whereHas('profile', fn ($query) => $query->where('name', 'Meridian Study Advisors'))
        ->firstOrFail();

    $this->actingAs($owner)
        ->post('/provider/team', [
            'providerAccountId' => (string) $account->id,
            'email' => 'newadvisor@example.com',
            'role' => 'advisor',
        ])
        ->assertRedirect();

    $this->assertDatabaseHas('provider_members', [
        'provider_account_id' => $account->id,
        'role' => 'advisor',
        'status' => 'invited',
    ]);
    $this->assertDatabaseHas('users', ['email' => 'newadvisor@example.com']);
});
