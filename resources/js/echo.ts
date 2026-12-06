import Echo from 'laravel-echo';
import Pusher from 'pusher-js';

declare global {
    interface Window {
        Pusher: typeof Pusher;
    }
}

window.Pusher = Pusher;

const appKey = import.meta.env.VITE_REVERB_APP_KEY as string | undefined;

/**
 * Laravel Echo client for Reverb (null when VITE_REVERB_* env is absent,
 * e.g. in tests or production without WebSockets configured).
 */
export const echo = appKey
    ? new Echo({
          broadcaster: 'reverb',
          key: appKey,
          wsHost: import.meta.env.VITE_REVERB_HOST as string | undefined,
          wsPort: Number(import.meta.env.VITE_REVERB_PORT ?? 80),
          wssPort: Number(import.meta.env.VITE_REVERB_PORT ?? 443),
          forceTLS: import.meta.env.VITE_REVERB_SCHEME === 'https',
          enabledTransports: ['ws', 'wss'],
      })
    : null;

export interface BroadcastedMessage {
    id: string;
    conversationId: string;
    senderId: number;
    senderName: string;
    body: string;
    attachments: import('@/types/marketplace').AttachmentSummary[];
    createdAtLabel: string;
}
