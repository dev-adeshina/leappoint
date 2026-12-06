<?php

use App\Models\CommissionRecord;
use App\Models\ConsultationType;
use App\Models\Inquiry;
use App\Models\ProviderAccount;
use App\Models\ServiceCategory;
use App\Models\ServiceListing;
use App\Models\User;
use App\Support\Currencies;
use App\Support\Payments\PaymentService;
use App\Support\Payments\PaystackGateway;
use Illuminate\Http\Client\Request;
use Illuminate\Support\Facades\Http;
use Inertia\Testing\AssertableInertia as Assert;

test('the default currency is config-driven and defaults to NGN', function () {
    expect(Currencies::defaultCode())->toBe('NGN')
        ->and(Currencies::normalize(null))->toBe('NGN')
        ->and(Currencies::normalize('usd'))->toBe('USD')
        ->and(Currencies::normalize('XXX'))->toBe('NGN')
        ->and(Currencies::supported())->toContain('NGN', 'GBP');
});

test('payments created without a currency use the configured default', function () {
    $user = User::factory()->create();
    $listing = ServiceListing::factory()->create(['price' => 5000]);

    $payment = app(PaymentService::class)->createPayment($user, $listing, 5000);

    expect($payment->currency)->toBe('NGN');
});

test('paystack receives the payment currency', function () {
    Http::fake([
        'api.paystack.co/*' => Http::response([
            'status' => true,
            'data' => [
                'authorization_url' => 'https://checkout.paystack.com/test',
                'reference' => 'ref-1',
            ],
        ]),
    ]);

    $user = User::factory()->create();
    $listing = ServiceListing::factory()->create(['price' => 5000, 'currency' => 'NGN']);
    $payment = app(PaymentService::class)->createPayment($user, $listing, 5000, 'NGN');

    $gateway = new PaystackGateway(['secret_key' => 'sk_test_example']);
    $gateway->initialize($payment);

    Http::assertSent(fn (Request $request) => ($request['currency'] ?? null) === 'NGN'
        && ($request['amount'] ?? null) === 500000);
});

test('providers can create a listing in a chosen currency', function () {
    $account = ProviderAccount::factory()->create();
    $category = ServiceCategory::factory()->create();

    $this->actingAs($account->owner)
        ->post('/provider/services', [
            'providerAccountId' => $account->id,
            'name' => 'Visa consultation',
            'categoryId' => $category->id,
            'pricingMethod' => 'fixed',
            'price' => 250,
            'currency' => 'USD',
        ])
        ->assertRedirect();

    expect(ServiceListing::query()->where('name', 'Visa consultation')->firstOrFail()->currency)
        ->toBe('USD');
});

test('listings default to the configured currency when none is chosen', function () {
    $account = ProviderAccount::factory()->create();
    $category = ServiceCategory::factory()->create();

    $this->actingAs($account->owner)
        ->post('/provider/services', [
            'providerAccountId' => $account->id,
            'name' => 'Default currency listing',
            'categoryId' => $category->id,
            'pricingMethod' => 'fixed',
            'price' => 1000,
        ])
        ->assertRedirect();

    expect(ServiceListing::query()->where('name', 'Default currency listing')->firstOrFail()->currency)
        ->toBe('NGN');
});

test('unsupported currencies are rejected on listings and consultations', function () {
    $account = ProviderAccount::factory()->create();
    $category = ServiceCategory::factory()->create();

    $this->actingAs($account->owner)
        ->post('/provider/services', [
            'providerAccountId' => $account->id,
            'name' => 'Bad currency',
            'categoryId' => $category->id,
            'pricingMethod' => 'fixed',
            'price' => 10,
            'currency' => 'XXX',
        ])
        ->assertSessionHasErrors('currency');

    $this->actingAs($account->owner)
        ->post('/provider/appointments/consultation-types', [
            'providerAccountId' => $account->id,
            'title' => 'Bad currency call',
            'duration' => 30,
            'format' => 'online',
            'price' => 10,
            'currency' => 'XXX',
        ])
        ->assertSessionHasErrors('currency');
});

test('providers can create a consultation priced in EUR (lowercase normalised)', function () {
    $account = ProviderAccount::factory()->create();

    $this->actingAs($account->owner)
        ->post('/provider/appointments/consultation-types', [
            'providerAccountId' => $account->id,
            'title' => 'Euro call',
            'duration' => 45,
            'format' => 'online',
            'price' => 120,
            'currency' => 'eur',
        ])
        ->assertRedirect();

    expect(ConsultationType::query()->where('title', 'Euro call')->firstOrFail()->currency)
        ->toBe('EUR');
});

test('quotes accept supported currencies and reject others', function () {
    $inquiry = Inquiry::factory()->create();
    $owner = $inquiry->providerAccount->owner;

    $this->actingAs($owner)
        ->post("/provider/inquiries/{$inquiry->id}/quote", [
            'amount' => 150000,
            'currency' => 'NGN',
            'terms' => 'Full visa application handling included.',
        ])
        ->assertRedirect();

    expect($inquiry->quotes()->firstOrFail()->currency)->toBe('NGN');

    $this->actingAs($owner)
        ->post("/provider/inquiries/{$inquiry->id}/quote", [
            'amount' => 10,
            'currency' => 'XXX',
            'terms' => 'Full visa application handling included.',
        ])
        ->assertSessionHasErrors('currency');
});

test('commission totals are grouped per currency', function () {
    $admin = User::factory()->create(['role' => User::ROLE_ADMIN]);

    CommissionRecord::factory()->create([
        'currency' => 'NGN',
        'amount' => 1200,
        'status' => CommissionRecord::STATUS_RECORDED,
    ]);
    CommissionRecord::factory()->create([
        'currency' => 'GBP',
        'amount' => 85,
        'status' => CommissionRecord::STATUS_RECORDED,
    ]);

    $this->actingAs($admin)
        ->get('/admin/commissions')
        ->assertOk()
        ->assertInertia(fn (Assert $page) => $page
            ->component('admin/commissions')
            ->has('totals', 2),
        );
});
