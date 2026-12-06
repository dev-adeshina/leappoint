<?php

namespace App\Http\Controllers;

use App\Events\MessageSent;
use App\Models\Conversation;
use App\Models\User;
use App\Notifications\MessageReceived;
use App\Support\Attachments\AttachmentService;
use Illuminate\Foundation\Auth\Access\AuthorizesRequests;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Notification;
use Illuminate\Support\Str;

class MessageController extends Controller
{
    use AuthorizesRequests;

    /**
     * Send a message in a conversation the signed-in user participates in,
     * notify the other participants, and broadcast it in real time.
     */
    public function store(Request $request, Conversation $conversation): RedirectResponse
    {
        $this->authorize('participate', $conversation);

        $validated = $request->validate([
            'body' => ['nullable', 'string', 'max:2000'],
            'attachment' => ['nullable', ...AttachmentService::validationRules()],
        ]);

        $body = trim((string) ($validated['body'] ?? ''));

        if ($body === '' && ! $request->hasFile('attachment')) {
            return back()->withErrors([
                'body' => 'Write a message or attach a file.',
            ]);
        }

        $message = DB::transaction(function () use ($request, $conversation, $body) {
            $message = $conversation->messages()->create([
                'sender_user_id' => $request->user()->id,
                'body' => $body,
            ]);

            if ($request->hasFile('attachment')) {
                app(AttachmentService::class)->store(
                    $request->file('attachment'),
                    $message,
                    $request->user(),
                );
            }

            $conversation->participants()
                ->where('user_id', $request->user()->id)
                ->update(['last_read_at' => now()]);

            return $message;
        });

        $message->load('attachments');

        $recipients = User::query()
            ->whereIn('id', $conversation->participants()->where('user_id', '!=', $request->user()->id)->pluck('user_id'))
            ->get();

        $attachmentName = $message->attachments()->value('original_name');
        $preview = $body !== ''
            ? Str::limit($body, 80)
            : 'Attachment · '.(is_string($attachmentName) && $attachmentName !== '' ? $attachmentName : 'file');

        foreach ($recipients as $recipient) {
            $url = $recipient->isAdmin() || $recipient->hasApprovedProviderMembership()
                ? "/provider/messages?conversation={$conversation->id}"
                : "/customer/messages?conversation={$conversation->id}";

            Notification::send($recipient, new MessageReceived(
                'New message',
                $request->user()->name.': '.$preview,
                $url,
            ));
        }

        MessageSent::dispatch($message);

        return back();
    }

    /**
     * Mark a conversation as read for the signed-in participant.
     */
    public function markRead(Request $request, Conversation $conversation): RedirectResponse
    {
        $this->authorize('participate', $conversation);

        $conversation->participants()
            ->where('user_id', $request->user()->id)
            ->update(['last_read_at' => now()]);

        return back();
    }
}
