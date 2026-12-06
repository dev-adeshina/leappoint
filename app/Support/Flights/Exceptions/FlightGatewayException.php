<?php

namespace App\Support\Flights\Exceptions;

use RuntimeException;

/**
 * Any failure talking to the flight gateway (network, auth, Duffel
 * error response, …). Messages are safe to show to users.
 */
class FlightGatewayException extends RuntimeException {}
