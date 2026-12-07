<?php

use App\Models\ProviderAccount;
use App\Models\User;
use Inertia\Testing\AssertableInertia as Assert;

test('guests are redirected from workspace security pages', function () {
    $this->get('/customer/security')->assertRedirect('/customer/login');
    $this->get('/provider/security')->assertRedirect('/customer/login');
    $this->get('/admin/security')->assertRedirect('/customer/login');
});

test('customers can open the security page with two factor off by default', function () {
    $customer = User::factory()->create(['role' => User::ROLE_CUSTOMER]);

    $this->actingAs($customer)
        ->get('/customer/security')
        ->assertOk()
        ->assertInertia(fn (Assert $page) => $page
            ->component('customer/security')
            ->where('canManageTwoFactor', true)
            ->where('twoFactorEnabled', false),
        );
});

test('approved providers can open the security page with two factor off by default', function () {
    $owner = User::factory()->create(['role' => User::ROLE_CUSTOMER]);
    ProviderAccount::factory()->create([
        'owner_user_id' => $owner->id,
        'status' => ProviderAccount::STATUS_APPROVED,
    ]);

    $this->actingAs($owner)
        ->get('/provider/security')
        ->assertOk()
        ->assertInertia(fn (Assert $page) => $page
            ->component('provider/security')
            ->where('canManageTwoFactor', true)
            ->where('twoFactorEnabled', false),
        );
});

test('admins can open the security page and are not required to enable two factor', function () {
    $admin = User::factory()->create(['role' => User::ROLE_ADMIN]);

    $this->actingAs($admin)
        ->get('/admin/security')
        ->assertOk()
        ->assertInertia(fn (Assert $page) => $page
            ->component('admin/security')
            ->where('canManageTwoFactor', true)
            ->where('twoFactorEnabled', false),
        );

    // Opt-in means an admin without 2FA still reaches the portal.
    $this->actingAs($admin)->get('/admin')->assertOk();
});

test('users with two factor enabled see it as enabled on their workspace security page', function () {
    $customer = User::factory()->withTwoFactor()->create(['role' => User::ROLE_CUSTOMER]);

    $this->actingAs($customer)
        ->get('/customer/security')
        ->assertOk()
        ->assertInertia(fn (Assert $page) => $page
            ->component('customer/security')
            ->where('twoFactorEnabled', true),
        );
});
