<?php

namespace App\Support\Flights;

use App\Contracts\FlightGateway;
use Illuminate\Support\Manager;

/**
 * Resolves the active flight gateway driver from config/duffel.php.
 * DUFFEL_DRIVER can force "duffel" or "fake"; with neither set, the
 * real Duffel driver is used when an API key is configured, otherwise
 * the deterministic fake (local development/tests).
 */
class FlightGatewayManager extends Manager
{
    public function getDefaultDriver(): string
    {
        $configured = config('duffel.default');

        if (is_string($configured) && $configured !== '') {
            return $configured;
        }

        return config('duffel.api_key') ? 'duffel' : 'fake';
    }

    public function createDuffelDriver(): FlightGateway
    {
        return new DuffelGateway((array) config('duffel', []));
    }

    public function createFakeDriver(): FlightGateway
    {
        return new FakeFlightGateway((array) config('duffel.gateways.fake', []));
    }

    /**
     * Whether results should be labelled as preview inventory: always
     * true for the fake driver, and true for Duffel test-mode tokens.
     */
    public function isPreview(): bool
    {
        if (! $this->driver() instanceof DuffelGateway) {
            return true;
        }

        return str_contains((string) config('duffel.api_key', ''), 'test');
    }
}
