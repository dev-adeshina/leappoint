<?php

return [

    /*
    |--------------------------------------------------------------------------
    | Default payment gateway
    |--------------------------------------------------------------------------
    |
    | The active gateway driver. Switch providers by changing this value
    | (via the PAYMENT_GATEWAY env var) — no code changes required.
    | Supported: "paystack", "flutterwave", "fake" (local development/tests).
    |
    */

    'default' => env('PAYMENT_GATEWAY', 'fake'),

    /*
    |--------------------------------------------------------------------------
    | Commission rate
    |--------------------------------------------------------------------------
    |
    | Platform commission recorded on each successful payment, as a
    | fraction (0.10 = 10%). Configurable here; the commercial model
    | (who collects, payout timing) is decided in Phase 2.
    |
    */

    'commission_rate' => (float) env('PAYMENT_COMMISSION_RATE', 0.10),

    /*
    |--------------------------------------------------------------------------
    | Appointment hold window
    |--------------------------------------------------------------------------
    |
    | Minutes an unpaid consultation booking is held before the slot is
    | released by the appointments:expire-unpaid scheduled command.
    |
    */

    'hold_minutes' => (int) env('PAYMENT_HOLD_MINUTES', 30),

    /*
    |--------------------------------------------------------------------------
    | Callback URL
    |--------------------------------------------------------------------------
    |
    | Where the gateway returns the payer after checkout. The callback
    | only triggers a server-side verification — payment success is
    | never taken from the browser redirect alone.
    |
    */

    'callback_url' => env('PAYMENT_CALLBACK_URL'),

    'gateways' => [

        'paystack' => [
            'secret_key' => env('PAYSTACK_SECRET_KEY'),
            'public_key' => env('PAYSTACK_PUBLIC_KEY'),
        ],

        'flutterwave' => [
            'secret_key' => env('FLUTTERWAVE_SECRET_KEY'),
            'webhook_secret' => env('FLUTTERWAVE_WEBHOOK_SECRET'),
        ],

        'fake' => [
            'secret' => env('FAKE_GATEWAY_SECRET', 'fake-webhook-secret'),
        ],

    ],

];
