<?php

return [

    /*
    |--------------------------------------------------------------------------
    | Duffel flights
    |--------------------------------------------------------------------------
    |
    | Phase 3 travel booking talks to Duffel (https://duffel.com) from a
    | server-side adapter only — the access token must never reach the
    | browser. Test-mode tokens (duffel_test_…) hit the same API host;
    | swap in a live token via DUFFEL_API_KEY once the commercial
    | arrangement (Duffel balance / Duffel Payments) is confirmed.
    |
    */

    'api_key' => env('DUFFEL_API_KEY'),

    'base_url' => env('DUFFEL_BASE_URL', 'https://api.duffel.com'),

    'timeout' => (int) env('DUFFEL_TIMEOUT', 30),

    // How Duffel orders are paid for at creation time. "card" (default,
    // per §14 #7 decision) pays with the customer's card via Duffel Cards:
    // browser card capture + a ready 3DS session id, never platform
    // gateways. "balance" pays from the Duffel account balance (legacy/
    // fallback path retained for internal use).
    'payment_type' => env('DUFFEL_PAYMENT_TYPE', 'card'),

    // Secret from the Duffel dashboard webhook settings. When set,
    // /webhooks/duffel only accepts correctly signed payloads.
    'webhook_secret' => env('DUFFEL_WEBHOOK_SECRET'),

    // Public URL Duffel should POST events to (used by the
    // duffel:subscribe-webhooks command; must be the deployed
    // /webhooks/duffel endpoint).
    'webhook_url' => env('DUFFEL_WEBHOOK_URL'),

    'webhook_events' => [
        'order.created',
        'order.updated',
        'order.airline_initiated_change_detected',
    ],

    /*
    |--------------------------------------------------------------------------
    | Default flight gateway driver
    |--------------------------------------------------------------------------
    |
    | "duffel" (real API) or "fake" (deterministic local/test offers).
    | When unset, the manager uses Duffel if an API key is configured,
    | otherwise the fake driver.
    |
    */

    'default' => env('DUFFEL_DRIVER'),

    'gateways' => [
        'fake' => [
            'fail' => (bool) env('FAKE_FLIGHT_GATEWAY_FAIL', false),
        ],
    ],

];
