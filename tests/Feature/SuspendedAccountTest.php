<?php

use App\Models\User;

test('suspended users are signed out on their next request', function () {
    $user = User::factory()->create(['status' => User::STATUS_SUSPENDED]);

    $this->actingAs($user)
        ->get('/dashboard')
        ->assertRedirect('/customer/login')
        ->assertSessionHasErrors('email');

    $this->assertGuest();
});

test('active users keep access', function () {
    $user = User::factory()->create();

    // /dashboard is only the post-login entry point into the workspace.
    $this->actingAs($user)->get('/dashboard')->assertRedirect('/customer');
});

test('suspended users cannot sign in with the correct password', function () {
    $user = User::factory()->create(['status' => User::STATUS_SUSPENDED]);

    $this->post(route('login.store'), [
        'email' => $user->email,
        'password' => 'password',
    ]);

    $this->assertGuest();
});

test('active users can still sign in', function () {
    $user = User::factory()->create();

    $this->post(route('login.store'), [
        'email' => $user->email,
        'password' => 'password',
    ]);

    $this->assertAuthenticatedAs($user);
});
