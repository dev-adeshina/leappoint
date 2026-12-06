<?php

use App\Models\Appointment;
use App\Models\CaseMilestone;
use App\Models\Inquiry;
use App\Models\Payment;
use App\Models\Quote;
use App\Models\Refund;
use App\Models\ServiceOrder;
use App\Models\User;
use App\Notifications\PaymentStatusChanged;
use App\Support\Payments\PaymentException;
use App\Support\Payments\PaymentService;
use Database\Seeders\DatabaseSeeder;
use Illuminate\Support\Facades\Http;
use Illuminate\Support\Facades\Notification;
use RuntimeException;

test('gateway callback confirms a held paid appointment when auto confirmed', function () {
    $this->seed(DatabaseSeeder::class);

    $amara = User::where('email', 'amara@example.com')->firstOrFail();
    $appointment = Appointment::query()
        ->where('appointment_number', 'APT-2026-2002')
        ->firstOrFail();
    $appointment->consultationType->update(['auto_confirm' => true]);

    $payment = app(PaymentService::class)->createPayment($amara, $appointment, 50.00, 'GBP');
    $payment->update(['gateway_reference' => 'fake-callback-ref']);

    $this->actingAs($amara)
        ->get('/payments/callback?reference=fake-callback-ref')
        ->assertRedirect('/customer/appointments');

    expect($payment->fresh()->status)->toBe(Payment::STATUS_PAID)
        ->and($appointment->fresh()->status)->toBe(Appointment::STATUS_CONFIRMED);
});

test('paid appointments that require provider approval become requested', function () {
    $this->seed(DatabaseSeeder::class);

    $amara = User::where('email', 'amara@example.com')->firstOrFail();
    $appointment = Appointment::query()
        ->where('appointment_number', 'APT-2026-2002')
        ->firstOrFail();

    // The seeded consultation requires provider approval (auto_confirm = false).
    $payment = app(PaymentService::class)->createPayment($amara, $appointment, 50.00, 'GBP');
    $payment->update(['gateway_reference' => 'fake-callback-ref']);

    $this->actingAs($amara)
        ->get('/payments/callback?reference=fake-callback-ref')
        ->assertRedirect('/customer/appointments');

    expect($appointment->fresh()->status)->toBe(Appointment::STATUS_REQUESTED)
        ->and($appointment->statusHistory()->first()->note)
        ->toBe('Payment received; awaiting provider confirmation.');
});

test('accepting a paid quote redirects to checkout and payment starts the case', function () {
    $this->seed(DatabaseSeeder::class);

    $owner = User::where('email', 'elena@meridian.example')->firstOrFail();
    $amara = User::where('email', 'amara@example.com')->firstOrFail();
    $inquiry = Inquiry::where('reference', 'INQ-2026-1042')->firstOrFail();
    $inquiry->update(['status' => Inquiry::STATUS_AWAITING_PROVIDER]);

    $this->actingAs($owner)
        ->post("/provider/inquiries/{$inquiry->id}/quote", [
            'amount' => '900',
            'currency' => 'GBP',
            'terms' => 'Fixed fee including document review and interview preparation.',
        ])
        ->assertRedirect();

    $quote = Quote::query()->where('inquiry_id', $inquiry->id)->latest('id')->firstOrFail();

    $this->actingAs($amara)
        ->post("/customer/quotes/{$quote->id}/accept", [])
        ->assertRedirect();

    $order = ServiceOrder::query()->where('quote_id', $quote->id)->firstOrFail();
    $payment = Payment::query()->where('payable_type', ServiceOrder::class)
        ->where('payable_id', $order->id)
        ->firstOrFail();

    expect($order->status)->toBe(ServiceOrder::STATUS_AWAITING_PAYMENT)
        ->and($payment->status)->toBe(Payment::STATUS_PENDING);

    $this->actingAs($amara)
        ->get('/payments/callback?reference='.$payment->gateway_reference)
        ->assertRedirect('/customer/orders/'.$order->id);

    expect($order->fresh()->status)->toBe(ServiceOrder::STATUS_IN_PROGRESS)
        ->and($order->milestones->first()->state)->toBe(CaseMilestone::STATE_IN_PROGRESS);
});

test('pay now checkout resumes an existing pending payment', function () {
    $this->seed(DatabaseSeeder::class);

    $amara = User::where('email', 'amara@example.com')->firstOrFail();
    $appointment = Appointment::query()
        ->where('appointment_number', 'APT-2026-2002')
        ->firstOrFail();

    $payment = app(PaymentService::class)->createPayment($amara, $appointment, 50.00, 'GBP');

    $this->actingAs($amara)
        ->get("/customer/payments/{$payment->id}/checkout")
        ->assertRedirect(url('/payments/callback?reference='.$payment->gateway_reference));
});

test('admin refunds cancel the linked appointment', function () {
    $this->seed(DatabaseSeeder::class);

    $amara = User::where('email', 'amara@example.com')->firstOrFail();
    $admin = User::where('email', 'admin@example.com')->firstOrFail();
    $appointment = Appointment::query()
        ->where('appointment_number', 'APT-2026-2002')
        ->firstOrFail();

    $service = app(PaymentService::class);
    $payment = $service->createPayment($amara, $appointment, 50.00, 'GBP');
    $service->verify($payment);

    expect($appointment->fresh()->status)->toBe(Appointment::STATUS_REQUESTED);

    $this->actingAs($admin)
        ->post("/admin/payments/{$payment->id}/refund", ['reason' => 'Customer cancelled'])
        ->assertRedirect();

    expect($payment->fresh()->status)->toBe(Payment::STATUS_REFUNDED)
        ->and($appointment->fresh()->status)->toBe(Appointment::STATUS_CANCELLED);
});

test('paystack initializes checkout against the real api shape', function () {
    config([
        'payments.default' => 'paystack',
        'payments.gateways.paystack.secret_key' => 'sk_test_paystack',
    ]);

    Http::fake([
        'api.paystack.co/*' => Http::response([
            'status' => true,
            'message' => 'Authorization URL created',
            'data' => [
                'authorization_url' => 'https://checkout.paystack.com/abc123',
                'reference' => 'paystack_test_ref',
            ],
        ]),
    ]);

    $user = User::factory()->create();
    $order = ServiceOrder::factory()->create(['customer_user_id' => $user->id]);

    $service = app(PaymentService::class);
    $payment = $service->createPayment($user, $order, 850.00, 'GBP');
    $result = $service->initialize($payment);

    expect($result['authorization_url'])->toBe('https://checkout.paystack.com/abc123')
        ->and($payment->fresh()->authorization_url)->toBe('https://checkout.paystack.com/abc123');

    Http::assertSent(fn ($request) => str_contains($request->url(), 'api.paystack.co/transaction')
        && ($request->header('Authorization')[0] ?? '') === 'Bearer sk_test_paystack');
});

test('paystack verification rejects an amount that does not match the payment', function () {
    config([
        'payments.default' => 'paystack',
        'payments.gateways.paystack.secret_key' => 'sk_test_paystack',
    ]);

    Http::fake([
        'api.paystack.co/transaction/verify/*' => Http::response([
            'status' => true,
            'message' => 'Verification successful',
            'data' => [
                'id' => 123456,
                'status' => 'success',
                'amount' => 100, // ₦1.00 / 1.00 while the payment is 850.00
                'currency' => 'GBP',
            ],
        ]),
    ]);

    $user = User::factory()->create();
    $order = ServiceOrder::factory()->create([
        'customer_user_id' => $user->id,
        'status' => ServiceOrder::STATUS_AWAITING_PAYMENT,
    ]);

    $service = app(PaymentService::class);
    $payment = $service->createPayment($user, $order, 850.00, 'GBP');

    expect(fn () => $service->verify($payment))->toThrow(RuntimeException::class);

    expect($payment->fresh()->status)->toBe(Payment::STATUS_PENDING)
        ->and($order->fresh()->status)->toBe(ServiceOrder::STATUS_AWAITING_PAYMENT);
});

test('refunds are only allowed once for a paid payment', function () {
    Notification::fake();
    config(['payments.default' => 'fake']);

    $user = User::factory()->create();
    $order = ServiceOrder::factory()->create(['customer_user_id' => $user->id]);

    $service = app(PaymentService::class);
    $payment = $service->createPayment($user, $order, 300.00);

    expect(fn () => $service->refund($payment))->toThrow(PaymentException::class);

    $service->verify($payment);

    // A refund already in progress blocks a second attempt.
    $inProgress = $payment->refunds()->create([
        'amount' => 300.00,
        'currency' => 'GBP',
        'status' => Refund::STATUS_PROCESSING,
    ]);

    expect(fn () => $service->refund($payment->fresh()))->toThrow(PaymentException::class);

    $inProgress->delete();

    // Once a full refund completes, the payment cannot be refunded again.
    $service->refund($payment->fresh());

    expect(fn () => $service->refund($payment->fresh()))->toThrow(PaymentException::class);

    Notification::assertSentTo(
        $user,
        PaymentStatusChanged::class,
        fn (PaymentStatusChanged $notification) => $notification->title === 'Refund issued',
    );
});

test('checkout after a failed payment starts a fresh payment', function () {
    config(['payments.default' => 'fake']);

    $user = User::factory()->create();
    $order = ServiceOrder::factory()->create(['customer_user_id' => $user->id]);

    $service = app(PaymentService::class);
    $payment = $service->createPayment($user, $order, 100.00);
    $payment->update(['gateway_reference' => $payment->gateway_reference.'-failed']);
    $service->verify($payment);

    expect($payment->fresh()->status)->toBe(Payment::STATUS_FAILED);

    $this->actingAs($user)
        ->get("/customer/payments/{$payment->id}/checkout")
        ->assertRedirect();

    $fresh = Payment::query()
        ->where('payable_type', ServiceOrder::class)
        ->where('payable_id', $order->id)
        ->where('status', Payment::STATUS_PENDING)
        ->firstOrFail();

    expect($fresh->id)->not->toBe($payment->id)
        ->and($fresh->user_id)->toBe($user->id);
});

test('a customer cannot open another customer’s checkout', function () {
    $owner = User::factory()->create();
    $other = User::factory()->create();
    $order = ServiceOrder::factory()->create(['customer_user_id' => $owner->id]);
    $payment = app(PaymentService::class)->createPayment($owner, $order, 100.00);

    $this->actingAs($other)
        ->get("/customer/payments/{$payment->id}/checkout")
        ->assertForbidden();
});

test('unpaid appointment holds expire after the hold window', function () {
    config(['payments.hold_minutes' => 30]);

    $stale = Appointment::factory()->create([
        'status' => Appointment::STATUS_AWAITING_PAYMENT,
        'created_at' => now()->subHour(),
    ]);
    $held = Appointment::factory()->create([
        'status' => Appointment::STATUS_AWAITING_PAYMENT,
    ]);

    $this->artisan('appointments:expire-unpaid')->assertSuccessful();

    expect($stale->fresh()->status)->toBe(Appointment::STATUS_CANCELLED)
        ->and($held->fresh()->status)->toBe(Appointment::STATUS_AWAITING_PAYMENT);
});

test('expiry keeps appointments that already have a paid payment', function () {
    $appointment = Appointment::factory()->create([
        'status' => Appointment::STATUS_AWAITING_PAYMENT,
        'created_at' => now()->subHour(),
    ]);

    app(PaymentService::class)
        ->createPayment($appointment->customer, $appointment, 50.00)
        ->update(['status' => Payment::STATUS_PAID]);

    $this->artisan('appointments:expire-unpaid')->assertSuccessful();

    expect($appointment->fresh()->status)->toBe(Appointment::STATUS_AWAITING_PAYMENT);
});

test('a signed paystack webhook confirms the payment and the appointment', function () {
    config([
        'payments.default' => 'paystack',
        'payments.gateways.paystack.secret_key' => 'sk_test_paystack',
    ]);

    $user = User::factory()->create();
    $appointment = Appointment::factory()->create([
        'customer_user_id' => $user->id,
        'status' => Appointment::STATUS_AWAITING_PAYMENT,
    ]);
    $appointment->consultationType->update(['auto_confirm' => true]);

    $payment = app(PaymentService::class)->createPayment($user, $appointment, 75.00, 'GBP');

    Http::fake([
        'api.paystack.co/transaction/verify/*' => Http::response([
            'status' => true,
            'data' => [
                'id' => 999,
                'status' => 'success',
                'amount' => 7500,
                'currency' => 'GBP',
            ],
        ]),
    ]);

    $payload = json_encode([
        'event' => 'charge.success',
        'data' => ['reference' => $payment->gateway_reference],
    ]);

    $this->call('POST', '/webhooks/payments/paystack', [], [], [], [
        'HTTP_x-paystack-signature' => hash_hmac('sha512', $payload, 'sk_test_paystack'),
        'CONTENT_TYPE' => 'application/json',
    ], $payload)
        ->assertOk()
        ->assertJsonPath('payment_status', 'paid');

    expect($payment->fresh()->status)->toBe(Payment::STATUS_PAID)
        ->and($appointment->fresh()->status)->toBe(Appointment::STATUS_CONFIRMED);
});
