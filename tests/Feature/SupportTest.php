<?php

use App\Models\AuditEvent;
use App\Models\Conversation;
use App\Models\SupportCase;
use App\Models\User;

test('customers can open a support case and reply', function () {
    $user = User::factory()->create();

    $this->actingAs($user)
        ->post('/customer/support', [
            'subject' => 'Payment issue',
            'description' => 'I was charged twice for one order.',
        ])
        ->assertRedirect();

    $case = SupportCase::query()
        ->where('opened_by_user_id', $user->id)
        ->firstOrFail();

    $this->actingAs($user)
        ->post("/customer/support/{$case->id}/reply", ['body' => 'Any update on this?'])
        ->assertRedirect();

    expect($case->replies()->count())->toBe(1)
        ->and($case->reference)->toStartWith('SUP-');
});

test('other users cannot read or reply to a support case', function () {
    $case = SupportCase::factory()->create();

    $this->actingAs(User::factory()->create())
        ->get("/customer/support/{$case->id}")
        ->assertForbidden();

    $this->actingAs(User::factory()->create())
        ->post("/customer/support/{$case->id}/reply", ['body' => 'Not mine'])
        ->assertForbidden();
});

test('a conversation can only be attached to a report by its participants', function () {
    $conversation = Conversation::factory()->create();
    $participant = User::factory()->create();
    $conversation->participants()->create(['user_id' => $participant->id]);

    $this->actingAs($participant)
        ->post('/customer/support', [
            'subject' => 'Reported conversation',
            'description' => 'The other party shared contact details off-platform.',
            'relatedConversationId' => (string) $conversation->id,
        ])
        ->assertRedirect();

    $case = SupportCase::query()->firstOrFail();

    expect($case->related_type)->toBe(Conversation::class)
        ->and($case->related_id)->toBe($conversation->id);

    $this->actingAs(User::factory()->create())
        ->post('/customer/support', [
            'subject' => 'Outsider report',
            'description' => 'Not my conversation.',
            'relatedConversationId' => (string) $conversation->id,
        ])
        ->assertNotFound();
});

test('admins reading a reported conversation record an audit event', function () {
    $admin = User::factory()->create(['role' => User::ROLE_ADMIN]);
    $conversation = Conversation::factory()->create();
    $case = SupportCase::factory()->create([
        'related_type' => Conversation::class,
        'related_id' => $conversation->id,
    ]);

    $this->actingAs($admin)
        ->get("/admin/support/{$case->id}")
        ->assertOk();

    expect(AuditEvent::query()
        ->where('action', 'Viewed conversation for support')
        ->where('subject_id', $case->id)
        ->exists())->toBeTrue();
});
