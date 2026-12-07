<?php

return [

    /*
    |--------------------------------------------------------------------------
    | Admin IP allowlist
    |--------------------------------------------------------------------------
    |
    | Comma-separated list of IPs / CIDR ranges allowed to reach the admin
    | portal at all (login page, access-request page and /admin/* routes).
    | Empty (the default) means no IP restriction. Set it in production
    | wherever admins connect from fixed networks, and make sure trusted
    | proxies are configured so $request->ip() is the real client IP.
    |
    | Example: ADMIN_ALLOWED_IPS=203.0.113.10,198.51.100.0/24
    |
    */

    'allowed_ips' => array_values(array_filter(array_map(
        fn (string $ip): string => trim($ip),
        explode(',', (string) env('ADMIN_ALLOWED_IPS', '')),
    ))),

    /*
    |--------------------------------------------------------------------------
    | Admin email allowlist
    |--------------------------------------------------------------------------
    |
    | Only accounts whose email is listed here may act as administrators,
    | even if their role is "admin" in the database: User::isAdmin() checks
    | this list, and Fortify refuses sign-in entirely to admin-role accounts
    | that are not on it. Comma-separated; matching is case-insensitive.
    |
    | Falls back to ADMIN_EMAIL (the administrator account seeded from
    | ADMIN_EMAIL / ADMIN_PASSWORD). An empty list disables the check and
    | falls back to role-only admins — set ADMIN_EMAILS in every real
    | environment, e.g. ADMIN_EMAILS=owner@example.com
    |
    */

    'emails' => array_values(array_filter(array_map(
        fn (string $email): string => strtolower(trim($email)),
        explode(',', (string) env('ADMIN_EMAILS', env('ADMIN_EMAIL', ''))),
    ))),

];
