<?php

use App\Models\CaseMilestone;
use App\Models\ProviderAccount;
use App\Models\ProviderMember;
use App\Models\ProviderProfile;
use App\Models\ServiceCategory;
use App\Models\ServiceListing;
use App\Models\ServiceOrder;
use App\Models\User;
use Database\Seeders\DatabaseSeeder;

test('provider account has profile, members and listings', function () {
    $account = ProviderAccount::factory()
        ->has(ProviderProfile::factory(), 'profile')
        ->has(ProviderMember::factory(), 'members')
        ->has(ServiceListing::factory(), 'listings')
        ->create([
            'owner_user_id' => User::factory()->create()->id,
        ]);

    expect($account->profile)->not->toBeNull()
        ->and($account->members)->toHaveCount(1)
        ->and($account->listings)->toHaveCount(1)
        ->and($account->listings->first()->category)->not->toBeNull();
});

test('user role helpers reflect admin approval and provider ownership', function () {
    $admin = User::factory()->create(['role' => User::ROLE_ADMIN, 'status' => User::STATUS_ACTIVE]);
    $customer = User::factory()->create(['role' => User::ROLE_CUSTOMER, 'status' => User::STATUS_ACTIVE]);

    expect($admin->isAdmin())->toBeTrue()
        ->and($customer->isCustomer())->toBeTrue()
        ->and($customer->hasApprovedProviderMembership())->toBeFalse();

    ProviderAccount::factory()->create([
        'owner_user_id' => $customer->id,
        'status' => ProviderAccount::STATUS_APPROVED,
    ]);

    expect($customer->fresh()->hasApprovedProviderMembership())->toBeTrue();
});

test('customer visible scope excludes internal milestones', function () {
    $order = ServiceOrder::factory()->create();

    CaseMilestone::factory()->create([
        'service_order_id' => $order->id,
        'visibility' => CaseMilestone::VISIBILITY_CUSTOMER,
        'sequence' => 1,
    ]);
    CaseMilestone::factory()->create([
        'service_order_id' => $order->id,
        'visibility' => CaseMilestone::VISIBILITY_INTERNAL,
        'sequence' => 2,
    ]);

    expect($order->milestones()->customerVisible()->count())->toBe(1)
        ->and($order->milestones()->count())->toBe(2);
});

test('demo seeder creates the prototype marketplace dataset', function () {
    $this->seed(DatabaseSeeder::class);

    expect(User::query()->where('role', User::ROLE_ADMIN)->where('email', 'admin@example.com')->exists())->toBeTrue()
        ->and(ProviderAccount::query()->where('status', ProviderAccount::STATUS_APPROVED)->count())->toBe(3)
        ->and(ServiceCategory::query()->count())->toBe(5)
        ->and(ServiceListing::query()->where('status', ServiceListing::STATUS_PUBLISHED)->count())->toBe(6)
        ->and(ServiceOrder::query()->where('order_number', 'LP-2026-1001')->exists())->toBeTrue()
        ->and(CaseMilestone::query()->where('visibility', CaseMilestone::VISIBILITY_INTERNAL)->count())->toBeGreaterThan(0);
});
