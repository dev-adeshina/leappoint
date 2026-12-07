<?php

use App\Models\ProviderAccount;
use App\Models\User;
use Inertia\Testing\AssertableInertia as Assert;

test('guests are offered sign-in instead of a workspace on the landing page', function () {
    $this->get(route('home'))
        ->assertOk()
        ->assertInertia(fn (Assert $page) => $page
            ->component('welcome')
            ->where('auth.user', null)
            ->where('workspaceUrl', null),
        );
});

test('signed-in customers are offered their workspace on the landing page', function () {
    $customer = User::factory()->create(['role' => User::ROLE_CUSTOMER]);

    $this->actingAs($customer)
        ->get(route('home'))
        ->assertOk()
        ->assertInertia(fn (Assert $page) => $page
            ->component('welcome')
            ->where('auth.user.email', $customer->email)
            ->where('workspaceUrl', '/customer'),
        );
});

test('approved providers are offered their workspace on the landing page', function () {
    $owner = User::factory()->create(['role' => User::ROLE_CUSTOMER]);
    ProviderAccount::factory()->create([
        'owner_user_id' => $owner->id,
        'status' => ProviderAccount::STATUS_APPROVED,
    ]);

    $this->actingAs($owner)
        ->get(route('home'))
        ->assertOk()
        ->assertInertia(fn (Assert $page) => $page
            ->component('welcome')
            ->where('workspaceUrl', '/provider'),
        );
});

test('admins are offered their workspace on the landing page', function () {
    $admin = User::factory()->create(['role' => User::ROLE_ADMIN]);

    $this->actingAs($admin)
        ->get(route('home'))
        ->assertOk()
        ->assertInertia(fn (Assert $page) => $page
            ->component('welcome')
            ->where('workspaceUrl', '/admin'),
        );
});
