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

    // How Duffel orders are paid for at creation time. "balance" pays
    // from the Duffel account balance; collecting customer cards inside
    // Duffel Payments is the alternative once §14 #7 is confirmed.
    'payment_type' => env('DUFFEL_PAYMENT_TYPE', 'balance'),

    // Secret from the Duffel dashboard webhook settings. When set,
    // /webhooks/duffel only accepts correctly signed payloads.
    'webhook_secret' => env('DUFFEL_WEBHOOK_SECRET'),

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
