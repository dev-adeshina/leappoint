<?php

namespace App\Support\Flights;

use App\Contracts\StayGateway;
use Illuminate\Support\Manager;

/**
 * Resolves the active stays gateway driver from config/stays.php.
 * STAY_DRIVER can force "duffel" or "fake"; with neither set, the
 * real Duffel driver is used when an API key is configured.
 */
class StayGatewayManager extends Manager
{
    public function getDefaultDriver(): string
    {
        $configured = config('stays.default');

        if (is_string($configured) && $configured !== '') {
            return $configured;
        }

        return config('duffel.api_key') ? 'duffel' : 'fake';
    }

    public function createDuffelDriver(): StayGateway
    {
        return new DuffelStaysGateway((array) config('duffel', []));
    }

    public function createFakeDriver(): StayGateway
    {
        return new FakeStayGateway((array) config('stays.gateways.fake', []));
    }

    /**
     * Whether results should be labelled preview inventory: always
     * true for the fake driver, and true for Duffel test-mode tokens.
     */
    public function isPreview(): bool
    {
        if (! $this->driver() instanceof DuffelStaysGateway) {
            return true;
        }

        return str_contains((string) config('duffel.api_key', ''), 'test');
    }
}
