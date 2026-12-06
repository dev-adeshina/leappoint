<?php

return [

    /*
    |--------------------------------------------------------------------------
    | Duffel Stays
    |--------------------------------------------------------------------------
    |
    | Hotels use the same Duffel account/token as flights. Search is by
    | geographic coordinates + radius (Duffel has no place-name search),
    | so destinations are curated here for the launch markets — extend
    | the list by config only. A geocoding provider can replace this
    | later without touching the gateway.
    |
    */

    'default' => env('STAY_DRIVER'),

    'destinations' => [
        ['name' => 'Lagos, Nigeria', 'latitude' => 6.5244, 'longitude' => 3.3792, 'radius' => 10],
        ['name' => 'Abuja, Nigeria', 'latitude' => 9.0579, 'longitude' => 7.4951, 'radius' => 10],
        ['name' => 'Port Harcourt, Nigeria', 'latitude' => 5.0097, 'longitude' => 6.9974, 'radius' => 10],
        ['name' => 'London, United Kingdom', 'latitude' => 51.5072, 'longitude' => -0.1276, 'radius' => 5],
        ['name' => 'Manchester, United Kingdom', 'latitude' => 53.4808, 'longitude' => -2.2426, 'radius' => 5],
        ['name' => 'Dubai, UAE', 'latitude' => 25.2048, 'longitude' => 55.2708, 'radius' => 10],
        ['name' => 'Johannesburg, South Africa', 'latitude' => -26.2041, 'longitude' => 28.0473, 'radius' => 10],
        ['name' => 'Nairobi, Kenya', 'latitude' => -1.2921, 'longitude' => 36.8219, 'radius' => 10],
    ],

    'gateways' => [
        'fake' => [
            'fail' => (bool) env('FAKE_STAY_GATEWAY_FAIL', false),
        ],
    ],

];
