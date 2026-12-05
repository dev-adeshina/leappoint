<?php

use App\Models\CaseMilestone;
use App\Models\CaseNote;
use App\Models\ProviderAccount;
use App\Models\ServiceOrder;
use App\Models\User;
use Database\Seeders\DatabaseSeeder;
use Inertia\Testing\AssertableInertia as Assert;

test('customer orders list only shows their own orders', function () {
    $this->seed(DatabaseSeeder::class);
    $amara = User::where('email', 'amara@example.com')->firstOrFail();

    $this->actingAs($amara)
        ->get('/customer/orders')
        ->assertOk()
        ->assertInertia(fn (Assert $page) => $page
            ->component('customer/orders')
            ->has('orders', 1)
            ->where('orders.0.orderNumber', 'LP-2026-1001'),
        );
});

test('customer order detail excludes internal milestones and notes', function () {
    $this->seed(DatabaseSeeder::class);
    $amara = User::where('email', 'amara@example.com')->firstOrFail();
    $order = ServiceOrder::where('order_number', 'LP-2026-1001')->firstOrFail();

    $response = $this->actingAs($amara)->get("/customer/orders/{$order->id}")->assertOk();

    $response->assertInertia(fn (Assert $page) => $page
        ->component('customer/order-detail')
        ->has('order.milestones', 8)
        ->has('notes', 1)
        ->where('notes.0.text', fn ($text) => ! str_contains((string) $text, 'finance office')),
    );

    // Internal milestone content must not appear anywhere in the payload.
    expect($response->getContent())->not->toContain('Internal: chase university finance office')
        ->and($response->getContent())->not->toContain('Chase the university finance office tomorrow');
});

test('other customers cannot view an order', function () {
    $this->seed(DatabaseSeeder::class);
    $priya = User::where('email', 'priya@example.com')->firstOrFail();
    $order = ServiceOrder::where('order_number', 'LP-2026-1001')->firstOrFail();

    $this->actingAs($priya)->get("/customer/orders/{$order->id}")->assertForbidden();
});

test('providers can update milestone state with history', function () {
    $this->seed(DatabaseSeeder::class);
    $owner = User::where('email', 'elena@meridian.example')->firstOrFail();
    $milestone = CaseMilestone::query()
        ->where('state', CaseMilestone::STATE_IN_PROGRESS)
        ->firstOrFail();

    $this->actingAs($owner)
        ->patch("/provider/orders/milestones/{$milestone->id}", [
            'state' => CaseMilestone::STATE_COMPLETED,
        ])
        ->assertRedirect();

    expect($milestone->fresh()->state)->toBe(CaseMilestone::STATE_COMPLETED)
        ->and($milestone->history()->where('new_state', CaseMilestone::STATE_COMPLETED)->exists())->toBeTrue();
});

test('outsider providers cannot update milestones', function () {
    $this->seed(DatabaseSeeder::class);
    $milestone = CaseMilestone::query()->firstOrFail();
    $outsiderAccount = ProviderAccount::factory()->create([
        'status' => ProviderAccount::STATUS_APPROVED,
    ]);

    $this->actingAs($outsiderAccount->owner)
        ->patch("/provider/orders/milestones/{$milestone->id}", [
            'state' => CaseMilestone::STATE_COMPLETED,
        ])
        ->assertForbidden();
});

test('provider customer updates and internal notes persist separately', function () {
    $this->seed(DatabaseSeeder::class);
    $owner = User::where('email', 'elena@meridian.example')->firstOrFail();
    $order = ServiceOrder::where('order_number', 'LP-2026-1001')->firstOrFail();

    $this->actingAs($owner)
        ->post("/provider/orders/{$order->id}/customer-update", [
            'customerUpdate' => 'We have received your documents and are reviewing them now.',
        ])
        ->assertRedirect();
    $this->actingAs($owner)
        ->post("/provider/orders/{$order->id}/internal-note", [
            'internalNote' => 'Check document expiry dates before submitting.',
        ])
        ->assertRedirect();

    $this->assertDatabaseHas('case_notes', [
        'service_order_id' => $order->id,
        'visibility' => CaseNote::VISIBILITY_CUSTOMER,
        'body' => 'We have received your documents and are reviewing them now.',
    ]);
    $this->assertDatabaseHas('case_notes', [
        'service_order_id' => $order->id,
        'visibility' => CaseNote::VISIBILITY_INTERNAL,
        'body' => 'Check document expiry dates before submitting.',
    ]);

    // The internal note is visible to the provider workspace...
    $this->actingAs($owner)
        ->get("/provider/orders/{$order->id}")
        ->assertOk()
        ->assertInertia(fn (Assert $page) => $page
            ->component('provider/order-detail')
            ->has('internalNotes', 2)
            ->has('customerUpdates', 2),
        );

    // ...but never to the customer.
    $amara = User::where('email', 'amara@example.com')->firstOrFail();
    $customerResponse = $this->actingAs($amara)->get("/customer/orders/{$order->id}")->assertOk();
    expect($customerResponse->getContent())->not->toContain('Check document expiry dates');
});

test('customer updates with action required move the active milestone to waiting for you', function () {
    $this->seed(DatabaseSeeder::class);
    $owner = User::where('email', 'elena@meridian.example')->firstOrFail();
    $order = ServiceOrder::where('order_number', 'LP-2026-1001')->firstOrFail();

    // LP-2026-1001 already has a waiting-for-you milestone; use
    // LP-2026-1007-style flow by resetting its active milestone first.
    $active = $order->milestones()
        ->where('state', CaseMilestone::STATE_IN_PROGRESS)
        ->firstOrFail();

    $this->actingAs($owner)
        ->post("/provider/orders/{$order->id}/customer-update", [
            'customerUpdate' => 'Please upload your sponsor letter.',
            'actionRequired' => '1',
        ])
        ->assertRedirect();

    expect($active->fresh()->state)->toBe(CaseMilestone::STATE_WAITING_FOR_YOU)
        ->and($active->fresh()->customer_action_required)->toBe('Please upload your sponsor letter.');
});
