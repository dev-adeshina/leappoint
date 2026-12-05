<?php

use App\Models\CommissionRecord;
use App\Models\Payment;
use App\Models\ServiceOrder;
use App\Models\User;
use App\Support\Payments\FakeGateway;
use App\Support\Payments\FlutterwaveGateway;
use App\Support\Payments\PaymentGatewayManager;
use App\Support\Payments\PaymentService;
use App\Support\Payments\PaystackGateway;

test('gateway driver resolves from config only and can be swapped', function () {
    config(['payments.default' => 'paystack']);
    expect((new PaymentGatewayManager(app()))->driver())->toBeInstanceOf(PaystackGateway::class);

    config(['payments.default' => 'flutterwave']);
    expect((new PaymentGatewayManager(app()))->driver())->toBeInstanceOf(FlutterwaveGateway::class);

    config(['payments.default' => 'fake']);
    expect((new PaymentGatewayManager(app()))->driver())->toBeInstanceOf(FakeGateway::class);
});

test('switching the configured default gateway changes new payments without code changes', function () {
    config(['payments.default' => 'paystack']);

    $user = User::factory()->create();
    $order = ServiceOrder::factory()->create(['customer_user_id' => $user->id]);

    $payment = app(PaymentService::class)->createPayment($user, $order, 100.00);

    expect($payment->gateway)->toBe('paystack')
        ->and($payment->gateway_reference)->not->toBeNull();
});

test('fake gateway end to end records one commission on verification', function () {
    config(['payments.default' => 'fake', 'payments.commission_rate' => 0.10]);

    $user = User::factory()->create();
    $order = ServiceOrder::factory()->create(['customer_user_id' => $user->id]);

    $service = app(PaymentService::class);
    $payment = $service->createPayment($user, $order, 850.00);
    $initialized = $service->initialize($payment);

    expect($initialized['authorization_url'])->toContain($payment->gateway_reference);

    $verified = $service->verify($payment);
    expect($verified->status)->toBe(Payment::STATUS_PAID)
        ->and($verified->paid_at)->not->toBeNull();

    // Verifying again is idempotent — still exactly one commission record.
    $service->verify($payment->fresh());

    expect(CommissionRecord::query()->where('payment_id', $payment->id)->count())->toBe(1)
        ->and((float) CommissionRecord::query()->value('amount'))->toBe(85.00);
});

test('fake webhook confirms payment once and rejects bad signatures', function () {
    config(['payments.default' => 'fake', 'payments.gateways.fake.secret' => 'test-secret']);

    $user = User::factory()->create();
    $order = ServiceOrder::factory()->create(['customer_user_id' => $user->id]);
    $payment = app(PaymentService::class)->createPayment($user, $order, 200.00);

    $payload = json_encode(['reference' => $payment->gateway_reference, 'status' => 'success']);
    $signature = hash_hmac('sha256', $payload, 'test-secret');

    $this->call('POST', '/webhooks/payments/fake', [], [], [], [
        'HTTP_x-fake-signature' => $signature,
        'CONTENT_TYPE' => 'application/json',
    ], $payload)
        ->assertOk()
        ->assertJsonPath('payment_status', 'paid');

    // Duplicate webhook delivery stays idempotent.
    $this->call('POST', '/webhooks/payments/fake', [], [], [], [
        'HTTP_x-fake-signature' => $signature,
        'CONTENT_TYPE' => 'application/json',
    ], $payload)
        ->assertOk();

    expect(CommissionRecord::query()->where('payment_id', $payment->id)->count())->toBe(1);

    $this->call('POST', '/webhooks/payments/fake', [], [], [], [
        'HTTP_x-fake-signature' => 'invalid-signature',
        'CONTENT_TYPE' => 'application/json',
    ], $payload)
        ->assertUnauthorized();
});

test('full refunds mark the payment refunded through the active gateway', function () {
    config(['payments.default' => 'fake']);

    $user = User::factory()->create();
    $order = ServiceOrder::factory()->create(['customer_user_id' => $user->id]);

    $service = app(PaymentService::class);
    $payment = $service->createPayment($user, $order, 300.00);
    $service->verify($payment);

    $refund = $service->refund($payment->fresh(), null, 'Customer cancelled before service start');

    expect($refund->status)->toBe('completed')
        ->and($payment->fresh()->status)->toBe(Payment::STATUS_REFUNDED);
});

test('paystack and flutterwave webhook signatures verify with their schemes', function () {
    config([
        'payments.gateways.paystack.secret_key' => 'sk_test_paystack',
        'payments.gateways.flutterwave.secret_key' => 'FLWSECK_test',
        'payments.gateways.flutterwave.webhook_secret' => 'flutterwave-webhook-secret',
    ]);

    $payload = '{"event":"charge.success"}';

    $paystack = new PaystackGateway(['secret_key' => 'sk_test_paystack']);
    expect($paystack->verifyWebhookSignature($payload, hash_hmac('sha512', $payload, 'sk_test_paystack')))->toBeTrue()
        ->and($paystack->verifyWebhookSignature($payload, 'bogus'))->toBeFalse()
        ->and($paystack->signatureHeaderName())->toBe('x-paystack-signature');

    $flutterwave = new FlutterwaveGateway([
        'secret_key' => 'FLWSECK_test',
        'webhook_secret' => 'flutterwave-webhook-secret',
    ]);
    expect($flutterwave->verifyWebhookSignature($payload, 'flutterwave-webhook-secret'))->toBeTrue()
        ->and($flutterwave->verifyWebhookSignature($payload, 'bogus'))->toBeFalse()
        ->and($flutterwave->signatureHeaderName())->toBe('verif-hash');
});
