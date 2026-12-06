<?php

use App\Models\Attachment;
use App\Models\AuditEvent;
use App\Models\CaseMilestone;
use App\Models\Conversation;
use App\Models\ProviderAccount;
use App\Models\ServiceOrder;
use App\Models\User;
use Illuminate\Http\UploadedFile;
use Illuminate\Support\Facades\Storage;

beforeEach(function () {
    Storage::fake('local');
});

function conversationWith(User $customer, User $providerUser): Conversation
{
    $order = ServiceOrder::factory()->create([
        'customer_user_id' => $customer->id,
    ]);
    $conversation = Conversation::factory()->create([
        'context_type' => ServiceOrder::class,
        'context_id' => $order->id,
    ]);
    $conversation->participants()->create(['user_id' => $customer->id]);
    $conversation->participants()->create(['user_id' => $providerUser->id]);

    return $conversation;
}

function pdfUpload(string $name = 'passport.pdf'): UploadedFile
{
    return UploadedFile::fake()->create($name, 12, 'application/pdf');
}

test('participants can send a file with a message and it appears in the thread', function () {
    $customer = User::factory()->create();
    $providerUser = User::factory()->create();
    $conversation = conversationWith($customer, $providerUser);

    // The factory order's provider owner must be the other participant
    // for realism; header values do not affect storage assertions here.
    $this->actingAs($customer)
        ->post("/customer/messages/{$conversation->id}", [
            'body' => 'Here is my passport scan.',
            'attachment' => pdfUpload(),
        ])
        ->assertRedirect();

    $message = $conversation->messages()->firstOrFail();
    $attachment = $message->attachments()->firstOrFail();

    expect($message->body)->toBe('Here is my passport scan.')
        ->and($attachment->original_name)->toBe('passport.pdf')
        ->and($attachment->mime_type)->toBe('application/pdf')
        ->and($attachment->uploaded_by_user_id)->toBe($customer->id);

    Storage::disk('local')->assertExists($attachment->path);
});

test('file-only messages are allowed and non-participants cannot send', function () {
    $customer = User::factory()->create();
    $providerUser = User::factory()->create();
    $conversation = conversationWith($customer, $providerUser);

    $this->actingAs($customer)
        ->post("/customer/messages/{$conversation->id}", [
            'attachment' => pdfUpload('statement.pdf'),
        ])
        ->assertRedirect();

    expect($conversation->messages()->firstOrFail()->body)->toBe('');

    $this->actingAs(User::factory()->create())
        ->post("/customer/messages/{$conversation->id}", [
            'body' => 'Not mine',
            'attachment' => pdfUpload(),
        ])
        ->assertForbidden();
});

test('unsupported file types and oversized files are rejected', function () {
    $customer = User::factory()->create();
    $providerUser = User::factory()->create();
    $conversation = conversationWith($customer, $providerUser);

    $this->actingAs($customer)
        ->post("/customer/messages/{$conversation->id}", [
            'attachment' => UploadedFile::fake()->create('malware.exe', 10, 'application/x-msdownload'),
        ])
        ->assertSessionHasErrors('attachment');

    $this->actingAs($customer)
        ->post("/customer/messages/{$conversation->id}", [
            'attachment' => UploadedFile::fake()->create('huge.pdf', 11000, 'application/pdf'),
        ])
        ->assertSessionHasErrors('attachment');

    expect(Attachment::query()->count())->toBe(0);
});

test('participants can download attachments; outsiders cannot', function () {
    $customer = User::factory()->create();
    $providerUser = User::factory()->create();
    $conversation = conversationWith($customer, $providerUser);
    $message = $conversation->messages()->create([
        'sender_user_id' => $customer->id,
        'body' => 'scan attached',
    ]);
    $attachment = Attachment::factory()->create([
        'attachable_type' => $message->getMorphClass(),
        'attachable_id' => $message->id,
        'uploaded_by_user_id' => $customer->id,
    ]);

    $this->actingAs($providerUser)
        ->get("/attachments/{$attachment->id}/download")
        ->assertOk()
        ->assertDownload($attachment->original_name);

    $this->actingAs(User::factory()->create())
        ->get("/attachments/{$attachment->id}/download")
        ->assertForbidden();
});

test('admin downloads of message attachments are audit-logged', function () {
    $customer = User::factory()->create();
    $providerUser = User::factory()->create();
    $conversation = conversationWith($customer, $providerUser);
    $message = $conversation->messages()->create([
        'sender_user_id' => $customer->id,
        'body' => '',
    ]);
    $attachment = Attachment::factory()->create([
        'attachable_type' => $message->getMorphClass(),
        'attachable_id' => $message->id,
        'uploaded_by_user_id' => $customer->id,
    ]);
    $admin = User::factory()->create(['role' => User::ROLE_ADMIN]);

    $this->actingAs($admin)
        ->get("/attachments/{$attachment->id}/download")
        ->assertOk();

    expect(AuditEvent::query()
        ->where('action', 'Downloaded message attachment')
        ->where('subject_id', $attachment->id)
        ->exists())->toBeTrue();
});

test('providers can attach files to milestones and customers can download them', function () {
    $account = ProviderAccount::factory()->create();
    $order = ServiceOrder::factory()->create([
        'provider_account_id' => $account->id,
    ]);
    $milestone = CaseMilestone::factory()->create([
        'service_order_id' => $order->id,
    ]);

    $this->actingAs($account->owner)
        ->post("/provider/orders/milestones/{$milestone->id}/attachments", [
            'attachment' => pdfUpload('cas-letter.pdf'),
        ])
        ->assertRedirect();

    $attachment = $milestone->attachments()->firstOrFail();

    expect($attachment->original_name)->toBe('cas-letter.pdf');

    $this->actingAs($order->customer)
        ->get("/attachments/{$attachment->id}/download")
        ->assertOk()
        ->assertDownload('cas-letter.pdf');

    $this->actingAs(User::factory()->create())
        ->get("/attachments/{$attachment->id}/download")
        ->assertForbidden();
});

test('non-provider users cannot attach files to milestones', function () {
    $order = ServiceOrder::factory()->create();
    $milestone = CaseMilestone::factory()->create([
        'service_order_id' => $order->id,
    ]);

    // Blocked by the provider workspace middleware (redirect), and
    // crucially nothing is stored.
    $this->actingAs($order->customer)
        ->post("/provider/orders/milestones/{$milestone->id}/attachments", [
            'attachment' => pdfUpload(),
        ])
        ->assertRedirect();

    expect($milestone->attachments()->count())->toBe(0);
});
