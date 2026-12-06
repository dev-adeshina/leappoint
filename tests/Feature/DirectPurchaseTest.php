<?php

use App\Models\ServiceListing;
use App\Models\ServiceOrder;
use App\Models\User;

test('customers can buy a fixed-price listing directly', function () {
    $user = User::factory()->create();
    $listing = ServiceListing::factory()->create([
        'pricing_method' => ServiceListing::PRICING_FIXED,
        'price' => 250.00,
        'currency' => 'GBP',
        'status' => ServiceListing::STATUS_PUBLISHED,
    ]);

    $this->actingAs($user)
        ->post("/services/{$listing->id}/purchase")
        ->assertRedirect();

    $order = ServiceOrder::query()
        ->where('service_listing_id', $listing->id)
        ->firstOrFail();

    expect($order->customer_user_id)->toBe($user->id)
        ->and($order->status)->toBe(ServiceOrder::STATUS_AWAITING_PAYMENT)
        ->and((float) $order->amount)->toBe(250.00)
        ->and($order->payments)->toHaveCount(1);
});

test('quote-only listings cannot be bought directly', function () {
    $user = User::factory()->create();
    $listing = ServiceListing::factory()->create([
        'pricing_method' => ServiceListing::PRICING_QUOTE,
        'price' => null,
        'status' => ServiceListing::STATUS_PUBLISHED,
    ]);

    $this->actingAs($user)
        ->post("/services/{$listing->id}/purchase")
        ->assertSessionHasErrors('purchase');

    expect(ServiceOrder::query()->count())->toBe(0);
});

test('guests are sent to login before buying', function () {
    $listing = ServiceListing::factory()->create([
        'pricing_method' => ServiceListing::PRICING_FIXED,
        'price' => 100.00,
        'status' => ServiceListing::STATUS_PUBLISHED,
    ]);

    $this->post("/services/{$listing->id}/purchase")
        ->assertRedirect('/customer/login');
});
