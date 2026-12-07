<?php

use App\Models\User;

test('admin portal is unrestricted when no ip allowlist is configured', function () {
    config(['admin.allowed_ips' => []]);

    $this->get('/admin/login')->assertOk();
    $this->get('/admin/register')->assertOk();
});

test('admin login returns 404 for ips outside the allowlist', function () {
    config(['admin.allowed_ips' => ['203.0.113.10']]);

    $this->get('/admin/login')->assertNotFound();
    $this->get('/admin/register')->assertNotFound();
});

test('admin login accepts ips inside an allowlisted cidr range', function () {
    config(['admin.allowed_ips' => ['127.0.0.0/8']]);

    $this->get('/admin/login')->assertOk();
});

test('authenticated admins are blocked from the portal outside the allowlist', function () {
    config(['admin.allowed_ips' => ['203.0.113.10']]);

    $admin = User::factory()->create(['role' => User::ROLE_ADMIN]);

    $this->actingAs($admin)->get('/admin')->assertNotFound();
});

test('ip allowlist does not affect public pages', function () {
    config(['admin.allowed_ips' => ['203.0.113.10']]);

    $this->get('/')->assertOk();
    $this->get('/customer/login')->assertOk();
});
