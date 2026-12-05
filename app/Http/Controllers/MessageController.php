<?php

namespace App\Http\Controllers;

use App\Events\MessageSent;
use App\Models\Conversation;
use App\Models\User;
use App\Notifications\MessageReceived;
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
            'body' => ['required', 'string', 'min:1', 'max:2000'],
        ]);

        $message = DB::transaction(function () use ($request, $conversation, $validated) {
            $message = $conversation->messages()->create([
                'sender_user_id' => $request->user()->id,
                'body' => $validated['body'],
            ]);

            $conversation->participants()
                ->where('user_id', $request->user()->id)
                ->update(['last_read_at' => now()]);

            return $message;
        });

        $recipients = User::query()
            ->whereIn('id', $conversation->participants()->where('user_id', '!=', $request->user()->id)->pluck('user_id'))
            ->get();

        foreach ($recipients as $recipient) {
            $url = $recipient->isAdmin() || $recipient->hasApprovedProviderMembership()
                ? "/provider/messages?conversation={$conversation->id}"
                : "/customer/messages?conversation={$conversation->id}";

            Notification::send($recipient, new MessageReceived(
                'New message',
                $request->user()->name.': '.Str::limit($validated['body'], 80),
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
