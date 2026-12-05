<?php

namespace App\Support\Payments;

use App\Contracts\PaymentGateway;
use Illuminate\Support\Manager;

/**
 * Resolves the active payment gateway driver from config/payments.php.
 * Switching providers is a configuration change only:
 * PAYMENT_GATEWAY=paystack | flutterwave | fake
 */
class PaymentGatewayManager extends Manager
{
    public function getDefaultDriver(): string
    {
        return (string) config('payments.default', 'fake');
    }

    public function createPaystackDriver(): PaymentGateway
    {
        return new PaystackGateway((array) config('payments.gateways.paystack', []));
    }

    public function createFlutterwaveDriver(): PaymentGateway
    {
        return new FlutterwaveGateway((array) config('payments.gateways.flutterwave', []));
    }

    public function createFakeDriver(): PaymentGateway
    {
        return new FakeGateway((array) config('payments.gateways.fake', []));
    }
}
