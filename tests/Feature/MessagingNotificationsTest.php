<?php

use App\Events\MessageSent;
use App\Models\Conversation;
use App\Models\ServiceListing;
use App\Models\ServiceOrder;
use App\Models\User;
use App\Notifications\CaseUpdateSent;
use App\Notifications\InquiryReceived;
use App\Notifications\MessageReceived;
use Database\Seeders\DatabaseSeeder;
use Illuminate\Support\Facades\Event;
use Illuminate\Support\Facades\Notification;
use Inertia\Testing\AssertableInertia as Assert;

test('customers can send messages and providers are notified', function () {
    $this->seed(DatabaseSeeder::class);
    Event::fake([MessageSent::class]);
    Notification::fake();

    $amara = User::where('email', 'amara@example.com')->firstOrFail();
    $elena = User::where('email', 'elena@meridian.example')->firstOrFail();
    $order = ServiceOrder::where('order_number', 'LP-2026-1001')->firstOrFail();
    $conversation = Conversation::query()
        ->where('context_type', ServiceOrder::class)
        ->where('context_id', $order->id)
        ->firstOrFail();

    $this->actingAs($amara)
        ->post("/customer/messages/{$conversation->id}", [
            'body' => 'I have uploaded the bank statements now.',
        ])
        ->assertRedirect();

    $this->assertDatabaseHas('messages', [
        'conversation_id' => $conversation->id,
        'sender_user_id' => $amara->id,
        'body' => 'I have uploaded the bank statements now.',
    ]);

    Event::assertDispatched(MessageSent::class);
    Notification::assertSentTo($elena, MessageReceived::class);

    // Sender's own unread marker advances; Elena now has the new message unread.
    expect($conversation->fresh()->unreadCountFor($elena))->toBeGreaterThan(0);
});

test('non participants cannot send messages or mark read', function () {
    $this->seed(DatabaseSeeder::class);
    $outsider = User::factory()->create();
    $order = ServiceOrder::where('order_number', 'LP-2026-1001')->firstOrFail();
    $conversation = Conversation::query()
        ->where('context_type', ServiceOrder::class)
        ->where('context_id', $order->id)
        ->firstOrFail();

    $this->actingAs($outsider)
        ->post("/customer/messages/{$conversation->id}", ['body' => 'Not my conversation.'])
        ->assertForbidden();

    $this->actingAs($outsider)
        ->post("/customer/messages/{$conversation->id}/read", [])
        ->assertForbidden();
});

test('marking read clears the unread count', function () {
    $this->seed(DatabaseSeeder::class);
    $amara = User::where('email', 'amara@example.com')->firstOrFail();
    $order = ServiceOrder::where('order_number', 'LP-2026-1001')->firstOrFail();
    $conversation = Conversation::query()
        ->where('context_type', ServiceOrder::class)
        ->where('context_id', $order->id)
        ->firstOrFail();

    expect($conversation->unreadCountFor($amara))->toBe(2);

    $this->actingAs($amara)
        ->post("/customer/messages/{$conversation->id}/read", [])
        ->assertRedirect();

    expect($conversation->fresh()->unreadCountFor($amara))->toBe(0);
});

test('customer update from provider notifies the customer', function () {
    $this->seed(DatabaseSeeder::class);
    Notification::fake();

    $owner = User::where('email', 'elena@meridian.example')->firstOrFail();
    $amara = User::where('email', 'amara@example.com')->firstOrFail();
    $order = ServiceOrder::where('order_number', 'LP-2026-1001')->firstOrFail();

    $this->actingAs($owner)
        ->post("/provider/orders/{$order->id}/customer-update", [
            'customerUpdate' => 'Your documents have been received and reviewed.',
        ])
        ->assertRedirect();

    Notification::assertSentTo($amara, CaseUpdateSent::class);
});

test('new inquiries notify provider members', function () {
    $this->seed(DatabaseSeeder::class);
    Notification::fake();

    $owner = User::where('email', 'elena@meridian.example')->firstOrFail();
    $customer = User::factory()->create(['role' => User::ROLE_CUSTOMER]);
    $listing = ServiceListing::query()
        ->where('name', 'like', 'UK student visa%')
        ->firstOrFail();

    $this->actingAs($customer)
        ->post("/services/{$listing->id}/inquire", [
            'subject' => 'Intake question',
            'message' => 'Could you confirm the document list for the next intake please?',
        ])
        ->assertRedirect();

    Notification::assertSentTo($owner, InquiryReceived::class);
});

test('notifications page lists warnings and mark all read works', function () {
    $this->seed(DatabaseSeeder::class);

    $amara = User::where('email', 'amara@example.com')->firstOrFail();
    $order = ServiceOrder::where('order_number', 'LP-2026-1001')->firstOrFail();
    $owner = User::where('email', 'elena@meridian.example')->firstOrFail();

    // Generate a real notification for Amara via a provider case update.
    $this->actingAs($owner)
        ->post("/provider/orders/{$order->id}/customer-update", [
            'customerUpdate' => 'Your documents have been received.',
        ]);

    $this->actingAs($amara)
        ->get('/customer/notifications')
        ->assertOk()
        ->assertInertia(fn (Assert $page) => $page
            ->component('customer/notifications')
            ->has('notifications', 1)
            ->where('notifications.0.isRead', false),
        );

    $this->actingAs($amara)
        ->post('/customer/notifications/read-all', [])
        ->assertRedirect();

    expect($amara->fresh()->unreadNotifications()->count())->toBe(0);
});
