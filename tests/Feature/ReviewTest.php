<?php

use App\Models\Appointment;
use App\Models\ProviderAccount;
use App\Models\ProviderProfile;
use App\Models\Review;
use App\Models\ServiceOrder;
use App\Models\SupportCase;
use App\Models\User;

test('customers can review their completed order', function () {
    $account = ProviderAccount::factory()->create();
    $customer = User::factory()->create();
    $order = ServiceOrder::factory()->create([
        'customer_user_id' => $customer->id,
        'provider_account_id' => $account->id,
        'status' => ServiceOrder::STATUS_COMPLETED,
    ]);

    $this->actingAs($customer)
        ->post('/customer/reviews', [
            'reviewableType' => 'order',
            'reviewableId' => (string) $order->id,
            'rating' => 5,
            'content' => 'Clear guidance and quick replies.',
        ])
        ->assertRedirect();

    $review = Review::query()->firstOrFail();

    expect($review->rating)->toBe(5)
        ->and($review->status)->toBe(Review::STATUS_PENDING)
        ->and($review->user_id)->toBe($customer->id)
        ->and($review->provider_account_id)->toBe($account->id)
        ->and($review->reviewable_type)->toBe(ServiceOrder::class)
        ->and($review->reviewable_id)->toBe($order->id);
});

test('an order must be completed before it can be reviewed', function () {
    $order = ServiceOrder::factory()->create([
        'status' => ServiceOrder::STATUS_IN_PROGRESS,
    ]);

    $this->actingAs($order->customer)
        ->post('/customer/reviews', [
            'reviewableType' => 'order',
            'reviewableId' => (string) $order->id,
            'rating' => 4,
        ])
        ->assertSessionHasErrors('review');

    expect(Review::query()->count())->toBe(0);
});

test('customers cannot review another customer’s transaction', function () {
    $order = ServiceOrder::factory()->create([
        'status' => ServiceOrder::STATUS_COMPLETED,
    ]);

    $this->actingAs(User::factory()->create())
        ->post('/customer/reviews', [
            'reviewableType' => 'order',
            'reviewableId' => (string) $order->id,
            'rating' => 3,
        ])
        ->assertForbidden();

    expect(Review::query()->count())->toBe(0);
});

test('a transaction can only be reviewed once', function () {
    $appointment = Appointment::factory()->create([
        'status' => Appointment::STATUS_COMPLETED,
    ]);

    foreach ([4, 5] as $rating) {
        $this->actingAs($appointment->customer)
            ->post('/customer/reviews', [
                'reviewableType' => 'appointment',
                'reviewableId' => (string) $appointment->id,
                'rating' => $rating,
            ]);
    }

    expect(Review::query()->count())->toBe(1);
});

test('providers can respond to reviews for their own account only', function () {
    $account = ProviderAccount::factory()->create();
    $review = Review::factory()->published()->create([
        'provider_account_id' => $account->id,
    ]);

    $this->actingAs($account->owner)
        ->post("/provider/reviews/{$review->id}/respond", [
            'response' => 'Thank you — we have improved our document checklist.',
        ])
        ->assertRedirect();

    expect($review->fresh()->provider_response)->toContain('document checklist')
        ->and($review->fresh()->responded_at)->not->toBeNull();

    $otherOwner = ProviderAccount::factory()->create()->owner;

    $this->actingAs($otherOwner)
        ->post("/provider/reviews/{$review->id}/respond", [
            'response' => 'Not my review.',
        ])
        ->assertForbidden();
});

test('admins moderate reviews and non-admins cannot', function () {
    $review = Review::factory()->create();

    $this->actingAs(User::factory()->create())
        ->patch("/admin/reviews/{$review->id}/status", ['status' => Review::STATUS_PUBLISHED])
        ->assertForbidden();

    $admin = User::factory()->create(['role' => User::ROLE_ADMIN]);

    $this->actingAs($admin)
        ->patch("/admin/reviews/{$review->id}/status", ['status' => Review::STATUS_PUBLISHED])
        ->assertRedirect();

    expect($review->fresh()->status)->toBe(Review::STATUS_PUBLISHED);
});

test('only published reviews are shown on the public provider profile', function () {
    $account = ProviderAccount::factory()->create();
    ProviderProfile::factory()->create(['provider_account_id' => $account->id]);

    Review::factory()->published()->create(['provider_account_id' => $account->id]);
    Review::factory()->create(['provider_account_id' => $account->id]);

    $this->get("/providers/{$account->id}")
        ->assertOk()
        ->assertInertia(fn ($page) => $page
            ->component('public/provider-profile')
            ->has('reviews', 1)
            ->where('reviewSummary.count', 1));
});

test('a review can be reported through a support case', function () {
    $review = Review::factory()->published()->create();
    $reporter = User::factory()->create();

    $this->actingAs($reporter)
        ->post('/customer/support', [
            'subject' => 'Reported review',
            'description' => 'This review contains personal information.',
            'relatedReviewId' => (string) $review->id,
        ])
        ->assertRedirect();

    $case = SupportCase::query()->firstOrFail();

    expect($case->related_type)->toBe(Review::class)
        ->and($case->related_id)->toBe($review->id);
});
