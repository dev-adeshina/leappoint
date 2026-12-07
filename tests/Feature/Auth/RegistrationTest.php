<?php

use Laravel\Fortify\Features;

beforeEach(function () {
    $this->skipUnlessFortifyHas(Features::registration());
});

test('registration screen can be rendered', function () {
    $response = $this->get(route('register'));

    $response->assertOk();
});

test('new users can register', function () {
    $response = $this->post(route('register.store'), [
        'name' => 'Test User',
        'email' => 'test@example.com',
        'password' => 'password',
        'password_confirmation' => 'password',
    ]);

    $this->assertAuthenticated();
    $response->assertRedirect(route('customer.overview', absolute: false));
});

test('provider sign-up records provider intent and redirects to the provider application', function () {
    $response = $this->post(route('register.store'), [
        'name' => 'Provider User',
        'email' => 'provider@example.com',
        'business_name' => 'Meridian Study Advisors',
        'account_intent' => 'provider',
        'password' => 'password',
        'password_confirmation' => 'password',
    ]);

    $this->assertAuthenticated();
    $response->assertRedirect('/provider-application');
    $this->assertDatabaseHas('users', [
        'email' => 'provider@example.com',
        'account_intent' => 'provider',
    ]);
});
