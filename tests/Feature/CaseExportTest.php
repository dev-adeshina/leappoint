<?php

use App\Models\CaseMilestone;
use App\Models\CaseNote;
use App\Models\ServiceOrder;
use App\Models\User;
use Illuminate\Testing\TestResponse;

function csvBody(TestResponse $response): string
{
    return $response->streamedContent();
}

function exportFixture(): array
{
    $order = ServiceOrder::factory()->create();
    $visible = CaseMilestone::factory()->create([
        'service_order_id' => $order->id,
        'name' => 'Visa lodged',
        'visibility' => CaseMilestone::VISIBILITY_CUSTOMER,
    ]);
    $internal = CaseMilestone::factory()->create([
        'service_order_id' => $order->id,
        'name' => 'Internal risk check',
        'visibility' => CaseMilestone::VISIBILITY_INTERNAL,
    ]);
    $customerNote = CaseNote::factory()->create([
        'service_order_id' => $order->id,
        'body' => 'Your documents were received.',
        'visibility' => CaseNote::VISIBILITY_CUSTOMER,
    ]);
    $internalNote = CaseNote::factory()->create([
        'service_order_id' => $order->id,
        'body' => 'Chase the school about CAS.',
        'visibility' => CaseNote::VISIBILITY_INTERNAL,
    ]);

    return [$order, $visible, $internal, $customerNote, $internalNote];
}

test('provider export includes internal milestones and notes', function () {
    [$order] = exportFixture();

    $response = $this->actingAs($order->providerAccount->owner)
        ->get("/provider/orders/{$order->id}/export")
        ->assertOk()
        ->assertHeader('Content-Type', 'text/csv; charset=UTF-8');

    $csv = csvBody($response);

    expect($csv)->toContain($order->order_number)
        ->and($csv)->toContain('Visa lodged')
        ->and($csv)->toContain('Internal risk check')
        ->and($csv)->toContain('Chase the school about CAS.');
});

test('customer export excludes internal milestones and notes', function () {
    [$order] = exportFixture();

    $csv = csvBody(
        $this->actingAs($order->customer)
            ->get("/customer/orders/{$order->id}/export")
            ->assertOk(),
    );

    expect($csv)->toContain('Visa lodged')
        ->and($csv)->toContain('Your documents were received.')
        ->and($csv)->not->toContain('Internal risk check')
        ->and($csv)->not->toContain('Chase the school about CAS.');
});

test('outsiders cannot export an order', function () {
    [$order] = exportFixture();

    $this->actingAs(User::factory()->create())
        ->get("/customer/orders/{$order->id}/export")
        ->assertForbidden();
});

test('admins can export the full case record', function () {
    [$order] = exportFixture();
    $admin = User::factory()->create(['role' => User::ROLE_ADMIN]);

    $csv = csvBody(
        $this->actingAs($admin)
            ->get("/admin/orders/{$order->id}/export")
            ->assertOk(),
    );

    expect($csv)->toContain('Internal risk check');
});
