<?php

namespace App\Events;

use App\Models\Attachment;
use App\Models\Message;
use Illuminate\Broadcasting\PrivateChannel;
use Illuminate\Contracts\Broadcasting\ShouldBroadcastNow;
use Illuminate\Foundation\Events\Dispatchable;
use Illuminate\Queue\SerializesModels;

class MessageSent implements ShouldBroadcastNow
{
    use Dispatchable, SerializesModels;

    public function __construct(public Message $message) {}

    /**
     * @return array<int, PrivateChannel>
     */
    public function broadcastOn(): array
    {
        return [
            new PrivateChannel('conversation.'.$this->message->conversation_id),
        ];
    }

    public function broadcastAs(): string
    {
        return 'message.sent';
    }

    /**
     * @return array<string, mixed>
     */
    public function broadcastWith(): array
    {
        return [
            'id' => (string) $this->message->id,
            'conversationId' => (string) $this->message->conversation_id,
            'senderId' => $this->message->sender_user_id,
            'senderName' => $this->message->sender->name,
            'body' => $this->message->body,
            'attachments' => $this->message->attachments
                ->map(fn (Attachment $attachment): array => [
                    'id' => (string) $attachment->id,
                    'name' => $attachment->original_name,
                    'mimeType' => $attachment->mime_type,
                    'sizeLabel' => $attachment->sizeLabel(),
                    'isImage' => $attachment->isImage(),
                    'downloadUrl' => route('attachments.download', $attachment),
                    'inlineUrl' => $attachment->isImage()
                        ? route('attachments.download', $attachment).'?inline=1'
                        : null,
                ])
                ->all(),
            'createdAtLabel' => $this->message->created_at?->format('j M, H:i') ?? '',
        ];
    }
}
