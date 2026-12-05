<?php

use App\Models\Appointment;
use App\Models\ConsultationAvailability;
use App\Models\ConsultationType;
use App\Models\Conversation;
use App\Models\ConversationParticipant;
use App\Models\Message;
use App\Models\ProviderAccount;
use App\Models\ServiceOrder;
use App\Models\User;
use Database\Seeders\DatabaseSeeder;

test('consultation type has availability and appointments', function () {
    $type = ConsultationType::factory()
        ->has(ConsultationAvailability::factory(), 'availability')
        ->has(Appointment::factory(), 'appointments')
        ->create([
            'provider_account_id' => ProviderAccount::factory()->create()->id,
        ]);

    expect($type->providerAccount)->not->toBeNull()
        ->and($type->availability)->toHaveCount(1)
        ->and($type->appointments)->toHaveCount(1)
        ->and($type->appointments->first()->customer)->not->toBeNull();
});

test('conversation context resolves polymorphically to its order', function () {
    $order = ServiceOrder::factory()->create();
    $conversation = Conversation::factory()->create([
        'context_type' => ServiceOrder::class,
        'context_id' => $order->id,
    ]);

    expect($conversation->context)->toBeInstanceOf(ServiceOrder::class)
        ->and($conversation->context->is($order))->toBeTrue();
});

test('unread count only counts other people messages after last read', function () {
    $order = ServiceOrder::factory()->create();
    $customer = User::factory()->create();
    $providerUser = User::factory()->create();

    $conversation = Conversation::factory()->create([
        'context_type' => ServiceOrder::class,
        'context_id' => $order->id,
    ]);

    ConversationParticipant::factory()->create([
        'conversation_id' => $conversation->id,
        'user_id' => $customer->id,
        'last_read_at' => '2026-12-02 09:00:00',
    ]);

    Message::factory()->create([
        'conversation_id' => $conversation->id,
        'sender_user_id' => $providerUser->id,
        'created_at' => '2026-12-02 10:05:00',
    ]);
    Message::factory()->create([
        'conversation_id' => $conversation->id,
        'sender_user_id' => $customer->id,
        'created_at' => '2026-12-05 14:20:00',
    ]);

    expect($conversation->unreadCountFor($customer))->toBe(1);

    $conversation->participants()
        ->where('user_id', $customer->id)
        ->update(['last_read_at' => now()]);

    expect($conversation->fresh()->unreadCountFor($customer))->toBe(0);
});

test('demo seeder creates consultations appointments and conversations', function () {
    $this->seed(DatabaseSeeder::class);

    expect(ConsultationType::query()->count())->toBeGreaterThanOrEqual(4)
        ->and(Appointment::query()->where('status', Appointment::STATUS_CONFIRMED)->exists())->toBeTrue()
        ->and(Conversation::query()->count())->toBe(3)
        ->and(Message::query()->count())->toBeGreaterThanOrEqual(5);

    $orderConversation = Conversation::query()
        ->where('context_type', ServiceOrder::class)
        ->first();

    $amara = User::query()->where('email', 'amara@example.com')->first();

    expect($orderConversation)->not->toBeNull()
        ->and($orderConversation->unreadCountFor($amara))->toBe(2);
});
