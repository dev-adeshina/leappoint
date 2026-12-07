<?php

use App\Models\ProviderAccount;
use App\Models\ProviderApplication;
use App\Models\User;

test('guests are redirected to the login page', function () {
    $response = $this->get(route('dashboard'));
    $response->assertRedirect(route('customer.login', absolute: false));
});

test('customers are sent to their workspace from the dashboard entry point', function () {
    $user = User::factory()->create();

    $this->actingAs($user)
        ->get(route('dashboard'))
        ->assertRedirect('/customer');
});

test('approved providers are sent to their workspace from the dashboard entry point', function () {
    $owner = User::factory()->create(['role' => User::ROLE_CUSTOMER]);
    ProviderAccount::factory()->create([
        'owner_user_id' => $owner->id,
        'status' => ProviderAccount::STATUS_APPROVED,
    ]);

    $this->actingAs($owner)
        ->get(route('dashboard'))
        ->assertRedirect('/provider');
});

test('provider-intent users are sent to their provider application from the dashboard entry point', function () {
    $user = User::factory()->create(['account_intent' => User::INTENT_PROVIDER]);

    $this->actingAs($user)
        ->get(route('dashboard'))
        ->assertRedirect('/provider-application');
});

test('providers with a pending application are sent to their application status', function () {
    $user = User::factory()->create(['account_intent' => User::INTENT_PROVIDER]);
    ProviderApplication::factory()->create(['applicant_user_id' => $user->id]);

    $this->actingAs($user)
        ->get(route('dashboard'))
        ->assertRedirect('/provider-application?status=pending');
});

test('admins are sent to their workspace from the dashboard entry point', function () {
    $admin = User::factory()->create(['role' => User::ROLE_ADMIN]);

    $this->actingAs($admin)
        ->get(route('dashboard'))
        ->assertRedirect('/admin');
});
