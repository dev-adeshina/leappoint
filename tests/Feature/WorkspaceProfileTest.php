<?php

use App\Models\ProviderAccount;
use App\Models\User;
use Inertia\Testing\AssertableInertia as Assert;

test('guests are redirected from workspace profile pages', function () {
    $this->get('/customer/profile')->assertRedirect('/customer/login');
    $this->get('/provider/profile')->assertRedirect('/customer/login');
    $this->get('/admin/profile')->assertRedirect('/customer/login');
});

test('customers can open their workspace profile page', function () {
    $customer = User::factory()->create(['role' => User::ROLE_CUSTOMER]);

    $this->actingAs($customer)
        ->get('/customer/profile')
        ->assertOk()
        ->assertInertia(fn (Assert $page) => $page
            ->component('customer/profile')
            ->where('mustVerifyEmail', true),
        );
});

test('approved providers can open their workspace profile page', function () {
    $owner = User::factory()->create(['role' => User::ROLE_CUSTOMER]);
    ProviderAccount::factory()->create([
        'owner_user_id' => $owner->id,
        'status' => ProviderAccount::STATUS_APPROVED,
    ]);

    $this->actingAs($owner)
        ->get('/provider/profile')
        ->assertOk()
        ->assertInertia(fn (Assert $page) => $page
            ->component('provider/profile')
            ->where('mustVerifyEmail', true),
        );
});

test('admins can open their workspace profile page', function () {
    $admin = User::factory()->create(['role' => User::ROLE_ADMIN]);

    $this->actingAs($admin)
        ->get('/admin/profile')
        ->assertOk()
        ->assertInertia(fn (Assert $page) => $page
            ->component('admin/profile')
            ->where('mustVerifyEmail', true),
        );
});

test('updating the profile from a workspace page redirects back to it', function () {
    $customer = User::factory()->create(['role' => User::ROLE_CUSTOMER]);

    $this->actingAs($customer)
        ->from('/customer/profile')
        ->patch(route('profile.update'), [
            'name' => 'New Name',
            'email' => $customer->email,
        ])
        ->assertSessionHasNoErrors()
        ->assertRedirect('/customer/profile');

    expect($customer->refresh()->name)->toBe('New Name');
});
