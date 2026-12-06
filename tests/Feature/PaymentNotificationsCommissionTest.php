<?php

use App\Models\CommissionRecord;
use App\Models\Payment;
use App\Models\ServiceOrder;
use App\Models\User;
use App\Notifications\PaymentStatusChanged;
use App\Support\Payments\PaymentService;
use Illuminate\Support\Facades\Notification;
use Inertia\Testing\AssertableInertia as Assert;

test('a failed payment notifies the customer', function () {
    config(['payments.default' => 'fake']);
    Notification::fake();

    $user = User::factory()->create();
    $order = ServiceOrder::factory()->create(['customer_user_id' => $user->id]);

    $service = app(PaymentService::class);
    $payment = $service->createPayment($user, $order, 100.00);
    $payment->update(['gateway_reference' => $payment->gateway_reference.'-failed']);

    $service->verify($payment);

    expect($payment->fresh()->status)->toBe(Payment::STATUS_FAILED);

    Notification::assertSentTo(
        $user,
        PaymentStatusChanged::class,
        fn (PaymentStatusChanged $notification) => $notification->title === 'Payment failed',
    );
});

test('a full refund reverses the recorded commission', function () {
    config(['payments.default' => 'fake', 'payments.commission_rate' => 0.10]);

    $user = User::factory()->create();
    $order = ServiceOrder::factory()->create(['customer_user_id' => $user->id]);

    $service = app(PaymentService::class);
    $payment = $service->createPayment($user, $order, 850.00);
    $service->verify($payment);

    $commission = CommissionRecord::query()->where('payment_id', $payment->id)->firstOrFail();

    expect($commission->status)->toBe(CommissionRecord::STATUS_RECORDED)
        ->and((float) $commission->amount)->toBe(85.00);

    $service->refund($payment->fresh());

    expect($commission->fresh()->status)->toBe(CommissionRecord::STATUS_REVERSED)
        ->and($payment->fresh()->status)->toBe(Payment::STATUS_REFUNDED);
});

test('admins can see commission records', function () {
    $admin = User::factory()->create(['role' => User::ROLE_ADMIN]);
    CommissionRecord::factory()->create();

    $this->actingAs($admin)
        ->get('/admin/commissions')
        ->assertOk()
        ->assertInertia(fn (Assert $page) => $page
            ->component('admin/commissions')
            ->has('commissions', 1)
            ->where('totals.0.currency', 'GBP')
            ->where('totals.0.recorded', 85),
        );
});

test('non-admins cannot view commission records', function () {
    $this->actingAs(User::factory()->create())
        ->get('/admin/commissions')
        ->assertForbidden();
});
