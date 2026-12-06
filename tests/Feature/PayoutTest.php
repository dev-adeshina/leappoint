<?php

use App\Models\CommissionRecord;
use App\Models\Payment;
use App\Models\PayoutRecord;
use App\Models\ProviderAccount;
use App\Models\ServiceOrder;
use App\Models\User;
use App\Support\Payments\PayoutService;
use Illuminate\Validation\ValidationException;
use Inertia\Testing\AssertableInertia as Assert;

function paidPaymentFor(ProviderAccount $account, float $amount, string $currency = 'NGN', string $status = Payment::STATUS_PAID): Payment
{
    $order = ServiceOrder::factory()->create([
        'provider_account_id' => $account->id,
    ]);

    return Payment::factory()->create([
        'user_id' => $order->customer_user_id,
        'payable_type' => ServiceOrder::class,
        'payable_id' => $order->id,
        'amount' => $amount,
        'currency' => $currency,
        'status' => $status,
        'paid_at' => $status === Payment::STATUS_PAID ? now() : null,
    ]);
}

test('available balance is paid earnings minus recorded commission', function () {
    $account = ProviderAccount::factory()->create();
    paidPaymentFor($account, 10000, 'NGN');
    CommissionRecord::factory()->create([
        'provider_account_id' => $account->id,
        'amount' => 1000,
        'currency' => 'NGN',
        'status' => CommissionRecord::STATUS_RECORDED,
    ]);

    $service = app(PayoutService::class);

    expect($service->balancesFor($account))->toHaveCount(1)
        ->and($service->availableFor($account, 'NGN'))->toBe(9000.0);
});

test('refunded payments and reversed commissions do not count as earnings', function () {
    $account = ProviderAccount::factory()->create();
    paidPaymentFor($account, 5000, 'NGN', Payment::STATUS_REFUNDED);
    CommissionRecord::factory()->create([
        'provider_account_id' => $account->id,
        'amount' => 500,
        'currency' => 'NGN',
        'status' => CommissionRecord::STATUS_REVERSED,
    ]);

    expect(app(PayoutService::class)->availableFor($account, 'NGN'))->toBe(0.0);
});

test('balances in different currencies never offset each other', function () {
    $account = ProviderAccount::factory()->create();
    paidPaymentFor($account, 1000, 'NGN');
    paidPaymentFor($account, 200, 'USD');

    $service = app(PayoutService::class);

    expect($service->availableFor($account, 'NGN'))->toBe(1000.0)
        ->and($service->availableFor($account, 'USD'))->toBe(200.0);

    $service->createPayout($account, 1000, 'NGN');

    expect(fn () => $service->createPayout($account, 1, 'NGN'))
        ->toThrow(ValidationException::class);

    // The USD balance is untouched by the NGN payout.
    expect($service->availableFor($account, 'USD'))->toBe(200.0);
});

test('pending payouts reserve the balance and failed payouts release it', function () {
    $account = ProviderAccount::factory()->create();
    paidPaymentFor($account, 3000, 'NGN');

    $service = app(PayoutService::class);
    $payout = $service->createPayout($account, 3000, 'NGN');

    expect($service->availableFor($account, 'NGN'))->toBe(0.0);

    $service->markFailed($payout);

    expect($service->availableFor($account, 'NGN'))->toBe(3000.0);
});

test('marking paid keeps the balance spent and records the reference', function () {
    $account = ProviderAccount::factory()->create();
    paidPaymentFor($account, 3000, 'NGN');

    $service = app(PayoutService::class);
    $payout = $service->createPayout($account, 2000, 'NGN');
    $service->markPaid($payout, 'bank-ref-1');

    $fresh = $payout->fresh();

    expect($fresh->status)->toBe(PayoutRecord::STATUS_PAID)
        ->and($fresh->gateway_reference)->toBe('bank-ref-1')
        ->and($fresh->paid_at)->not->toBeNull()
        ->and($service->availableFor($account, 'NGN'))->toBe(1000.0);

    expect(fn () => $service->markPaid($fresh))
        ->toThrow(ValidationException::class);
});

test('admins can create and settle payouts; over-payouts are rejected', function () {
    $admin = User::factory()->create(['role' => User::ROLE_ADMIN]);
    $account = ProviderAccount::factory()->create();
    paidPaymentFor($account, 8000, 'NGN');

    $this->actingAs($admin)
        ->post('/admin/payouts', [
            'providerAccountId' => $account->id,
            'amount' => 9000,
            'currency' => 'NGN',
        ])
        ->assertSessionHasErrors('amount');

    $this->actingAs($admin)
        ->post('/admin/payouts', [
            'providerAccountId' => $account->id,
            'amount' => 8000,
            'currency' => 'NGN',
        ])
        ->assertRedirect();

    $payout = PayoutRecord::query()->firstOrFail();

    expect($payout->status)->toBe(PayoutRecord::STATUS_PENDING);

    $this->actingAs($admin)
        ->patch("/admin/payouts/{$payout->id}/status", [
            'status' => 'paid',
            'gatewayReference' => 'transfer-123',
        ])
        ->assertRedirect();

    expect($payout->fresh()->status)->toBe(PayoutRecord::STATUS_PAID)
        ->and($payout->fresh()->gateway_reference)->toBe('transfer-123');
});

test('non-admins cannot manage payouts', function () {
    $this->actingAs(User::factory()->create())
        ->get('/admin/payouts')
        ->assertForbidden();
});

test('providers see only their own balances and payout history', function () {
    $account = ProviderAccount::factory()->create();
    paidPaymentFor($account, 4000, 'NGN');
    $own = PayoutRecord::factory()->create([
        'provider_account_id' => $account->id,
        'amount' => 1000,
        'currency' => 'NGN',
        'status' => PayoutRecord::STATUS_PAID,
    ]);
    $otherAccount = ProviderAccount::factory()->create();
    PayoutRecord::factory()->create([
        'provider_account_id' => $otherAccount->id,
        'amount' => 999,
        'currency' => 'NGN',
        'status' => PayoutRecord::STATUS_PAID,
    ]);

    $this->actingAs($account->owner)
        ->get('/provider/payouts')
        ->assertOk()
        ->assertInertia(fn (Assert $page) => $page
            ->component('provider/payouts')
            ->has('payouts', 1)
            ->where('payouts.0.id', (string) $own->id)
            ->where('balances.0.available', 3000),
        );
});
