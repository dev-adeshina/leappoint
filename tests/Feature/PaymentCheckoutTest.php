<?php

use App\Models\Appointment;
use App\Models\CaseMilestone;
use App\Models\Inquiry;
use App\Models\Payment;
use App\Models\Quote;
use App\Models\ServiceOrder;
use App\Models\User;
use App\Support\Payments\PaymentService;
use Database\Seeders\DatabaseSeeder;
use Illuminate\Support\Facades\Http;

test('gateway callback confirms a held paid appointment', function () {
    $this->seed(DatabaseSeeder::class);

    $amara = User::where('email', 'amara@example.com')->firstOrFail();
    $appointment = Appointment::query()
        ->where('appointment_number', 'APT-2026-2002')
        ->firstOrFail();

    $payment = app(PaymentService::class)->createPayment($amara, $appointment, 50.00, 'GBP');
    $payment->update(['gateway_reference' => 'fake-callback-ref']);

    $this->actingAs($amara)
        ->get('/payments/callback?reference=fake-callback-ref')
        ->assertRedirect('/customer/appointments');

    expect($payment->fresh()->status)->toBe(Payment::STATUS_PAID)
        ->and($appointment->fresh()->status)->toBe(Appointment::STATUS_CONFIRMED);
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

    expect($appointment->fresh()->status)->toBe(Appointment::STATUS_CONFIRMED);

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
