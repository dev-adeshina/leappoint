<?php

use App\Models\CaseMilestone;
use App\Models\ProviderAccount;
use App\Models\ProviderApplication;
use App\Models\ProviderMember;
use App\Models\ServiceOrder;
use App\Models\User;

test('guests are redirected to the customer login from workspaces', function () {
    $this->get('/customer')->assertRedirect('/customer/login');
    $this->get('/provider')->assertRedirect('/customer/login');
    $this->get('/admin')->assertRedirect('/customer/login');
});

test('customers cannot access admin or unapproved provider workspaces', function () {
    $customer = User::factory()->create(['role' => User::ROLE_CUSTOMER]);

    $this->actingAs($customer)->get('/admin')->assertForbidden();
    $this->actingAs($customer)->get('/provider')->assertRedirect('/provider-application');
    $this->actingAs($customer)->get('/customer')->assertOk();
});

test('approved providers and admins can access their workspaces', function () {
    $owner = User::factory()->create(['role' => User::ROLE_CUSTOMER]);
    ProviderAccount::factory()->create([
        'owner_user_id' => $owner->id,
        'status' => ProviderAccount::STATUS_APPROVED,
    ]);

    $this->actingAs($owner)->get('/provider')->assertOk();

    $admin = User::factory()->create(['role' => User::ROLE_ADMIN]);
    $this->actingAs($admin)->get('/admin')->assertOk();
    $this->actingAs($admin)->get('/provider')->assertOk();
});

test('login redirects each role to its workspace', function () {
    $customer = User::factory()->create(['role' => User::ROLE_CUSTOMER]);
    $this->post('/login', ['email' => $customer->email, 'password' => 'password'])
        ->assertRedirect('/customer');
    auth()->logout();

    $providerOwner = User::factory()->create(['role' => User::ROLE_CUSTOMER]);
    ProviderAccount::factory()->create([
        'owner_user_id' => $providerOwner->id,
        'status' => ProviderAccount::STATUS_APPROVED,
    ]);
    $this->post('/login', ['email' => $providerOwner->email, 'password' => 'password'])
        ->assertRedirect('/provider');
    auth()->logout();

    $admin = User::factory()->create(['role' => User::ROLE_ADMIN]);
    $this->post('/login', ['email' => $admin->email, 'password' => 'password'])
        ->assertRedirect('/admin');
});

test('registration redirects new customers to the customer workspace', function () {
    $this->post('/register', [
        'name' => 'New Customer',
        'email' => 'newcustomer@example.com',
        'password' => 'password',
        'password_confirmation' => 'password',
    ])->assertRedirect('/customer');

    $this->assertAuthenticated();
    $this->assertDatabaseHas('users', [
        'email' => 'newcustomer@example.com',
        'role' => User::ROLE_CUSTOMER,
    ]);
});

test('order policy allows customer provider team and admin but not outsiders', function () {
    $customer = User::factory()->create();
    $outsider = User::factory()->create();
    $admin = User::factory()->create(['role' => User::ROLE_ADMIN]);

    $account = ProviderAccount::factory()->create();
    $teamMember = User::factory()->create();
    ProviderMember::factory()->create([
        'provider_account_id' => $account->id,
        'user_id' => $teamMember->id,
        'role' => ProviderMember::ROLE_CASE_MANAGER,
        'status' => 'active',
    ]);

    $order = ServiceOrder::factory()->create([
        'customer_user_id' => $customer->id,
        'provider_account_id' => $account->id,
    ]);

    expect($customer->can('view', $order))->toBeTrue()
        ->and($teamMember->can('view', $order))->toBeTrue()
        ->and($teamMember->can('update', $order))->toBeTrue()
        ->and($outsider->can('view', $order))->toBeFalse()
        ->and($admin->can('view', $order))->toBeTrue();
});

test('customers cannot view internal milestones', function () {
    $customer = User::factory()->create();
    $order = ServiceOrder::factory()->create(['customer_user_id' => $customer->id]);

    $visible = CaseMilestone::factory()->create([
        'service_order_id' => $order->id,
        'visibility' => CaseMilestone::VISIBILITY_CUSTOMER,
    ]);
    $internal = CaseMilestone::factory()->create([
        'service_order_id' => $order->id,
        'visibility' => CaseMilestone::VISIBILITY_INTERNAL,
    ]);

    expect($customer->can('view', $visible))->toBeTrue()
        ->and($customer->can('view', $internal))->toBeFalse()
        ->and($customer->can('update', $visible))->toBeFalse();
});

test('signed in users can submit a provider application', function () {
    $customer = User::factory()->create([
        'name' => 'Amara Okafor',
        'email' => 'amara@example.com',
        'role' => User::ROLE_CUSTOMER,
    ]);

    $this->actingAs($customer)->post('/provider-application', [
        'businessName' => 'Amara Advisory',
        'providerType' => 'Consultant',
        'contactName' => 'Amara Okafor',
        'email' => 'amara@example.com',
        'locations' => 'London, United Kingdom',
        'hours' => 'Mon-Fri, 9:00-17:30',
        'destinations' => 'United Kingdom, Canada',
        'languages' => 'English',
        'servicesSummary' => 'Independent visa application advice for students and visitors.',
        'terms' => 'on',
    ])->assertRedirect('/provider-application?status=pending');

    $this->assertDatabaseHas('provider_applications', [
        'business_name' => 'Amara Advisory',
        'applicant_user_id' => $customer->id,
        'status' => ProviderApplication::STATUS_PENDING,
    ]);
    $this->assertDatabaseHas('provider_accounts', [
        'owner_user_id' => $customer->id,
        'status' => ProviderAccount::STATUS_PENDING_REVIEW,
    ]);
});

test('guests cannot submit a provider application', function () {
    $this->post('/provider-application', [
        'businessName' => 'Guest Business',
        'providerType' => 'Consultant',
        'contactName' => 'Guest',
        'email' => 'guest@example.com',
        'servicesSummary' => 'A sufficiently detailed services summary for validation.',
        'terms' => 'on',
    ])->assertRedirect('/customer/login');
});
