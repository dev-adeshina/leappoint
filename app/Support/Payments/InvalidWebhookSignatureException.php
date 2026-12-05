<?php

namespace App\Support\Payments;

use RuntimeException;

/**
 * The webhook payload's signature did not match the gateway secret.
 */
class InvalidWebhookSignatureException extends RuntimeException {}
