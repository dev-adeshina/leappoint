<?php

namespace App\Support\Payments;

use RuntimeException;

/**
 * A payment operation was rejected by business rules (e.g. refunding an
 * unpaid payment) rather than by a gateway/network failure. The message
 * is safe to show to the person who triggered it.
 */
class PaymentException extends RuntimeException {}
