<?php

use App\Models\User;

test('allowlisted admin-role accounts can sign in and reach the admin workspace', function () {
    config(['admin.emails' => ['boss@example.com']]);

    $admin = User::factory()->create([
        'email' => 'boss@example.com',
        'role' => User::ROLE_ADMIN,
    ]);

    $this->post(route('login.store'), [
        'email' => 'boss@example.com',
        'password' => 'password',
    ])
        ->assertRedirect('/admin');

    $this->assertAuthenticatedAs($admin);
});

test('admin-role accounts missing from the allowlist cannot sign in', function () {
    config(['admin.emails' => ['boss@example.com']]);

    User::factory()->create([
        'email' => 'other-admin@example.com',
        'role' => User::ROLE_ADMIN,
    ]);

    $this->post(route('login.store'), [
        'email' => 'other-admin@example.com',
        'password' => 'password',
    ])
        ->assertSessionHasErrors('email');

    $this->assertGuest();
});

test('non-allowlisted admin-role accounts are refused by admin routes', function () {
    config(['admin.emails' => ['boss@example.com']]);

    $admin = User::factory()->create([
        'email' => 'other-admin@example.com',
        'role' => User::ROLE_ADMIN,
    ]);

    $this->actingAs($admin)->get('/admin')->assertForbidden();
});

test('customers are unaffected by the admin allowlist', function () {
    config(['admin.emails' => ['boss@example.com']]);

    $customer = User::factory()->create(['role' => User::ROLE_CUSTOMER]);

    $this->post(route('login.store'), [
        'email' => $customer->email,
        'password' => 'password',
    ])
        ->assertRedirect('/customer');

    $this->assertAuthenticatedAs($customer);
});

test('admin allowlist matching is case-insensitive', function () {
    config(['admin.emails' => ['BOSS@Example.com']]);

    $admin = User::factory()->create([
        'email' => 'boss@example.com',
        'role' => User::ROLE_ADMIN,
    ]);

    expect($admin->isAdmin())->toBeTrue();
});
