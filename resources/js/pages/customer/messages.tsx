import { Head, usePage } from '@inertiajs/react';
import {
    ArrowLeft,
    CalendarDays,
    FolderOpen,
    Inbox,
    Plane,
    Send,
} from 'lucide-react';
import { useState } from 'react';
import type { FormEvent } from 'react';
import { PageHeader } from '@/components/marketplace/page-header';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { cn } from '@/lib/utils';
import { mockConversations, mockCurrentUser } from '@/data/mock';
import type { Conversation, Message } from '@/types/marketplace';

const contextIcons: Record<Conversation['contextType'], typeof Inbox> = {
    inquiry: Inbox,
    service_order: FolderOpen,
    appointment: CalendarDays,
    booking: Plane,
};

export default function CustomerMessages() {
    const { url } = usePage();
    const initialConversation = new URLSearchParams(
        url.split('?')[1] ?? '',
    ).get('conversation');
    const [conversations, setConversations] = useState(mockConversations);
    const [selectedId, setSelectedId] = useState<string>(
        conversations.some((item) => item.id === initialConversation)
            ? (initialConversation as string)
            : (conversations[0]?.id ?? ''),
    );
    const [draft, setDraft] = useState('');
    const [reported, setReported] = useState(false);
    const [mobileThreadOpen, setMobileThreadOpen] = useState(false);

    const selected = conversations.find((item) => item.id === selectedId);
    const myFirstName = mockCurrentUser.customer.name.split(' ')[0];

    const selectConversation = (id: string) => {
        setSelectedId(id);
        setMobileThreadOpen(true);
        setReported(false);
        setConversations((current) =>
            current.map((item) =>
                item.id === id ? { ...item, unreadCount: 0 } : item,
            ),
        );
    };

    const handleSend = (event: FormEvent<HTMLFormElement>) => {
        event.preventDefault();
        const body = draft.trim();

        if (!body || !selected) {
            return;
        }

        const message: Message = {
            id: `msg-local-${Date.now()}`,
            senderName: mockCurrentUser.customer.name,
            senderRole: 'customer',
            body,
            sentAtLabel: 'Just now (prototype)',
        };

        setConversations((current) =>
            current.map((item) =>
                item.id === selected.id
                    ? {
                          ...item,
                          preview: body,
                          updatedAtLabel: 'Just now',
                          messages: [...(item.messages ?? []), message],
                      }
                    : item,
            ),
        );
        setDraft('');
    };

    return (
        <>
            <Head title="Messages" />
            <div className="flex flex-col gap-6">
                <PageHeader
                    title="Messages"
                    description="Every conversation is linked to an inquiry, order, appointment or booking — there is no general inbox."
                />

                <div className="grid items-start gap-4 lg:grid-cols-[360px_minmax(0,1fr)]">
                    <Card
                        className={cn(
                            'flex flex-col gap-1 py-3',
                            mobileThreadOpen && 'hidden lg:flex',
                        )}
                    >
                        {conversations.map((conversation) => {
                            const Icon = contextIcons[conversation.contextType];
                            const active = conversation.id === selectedId;

                            return (
                                <button
                                    key={conversation.id}
                                    type="button"
                                    onClick={() =>
                                        selectConversation(conversation.id)
                                    }
                                    aria-current={active ? 'true' : undefined}
                                    className={cn(
                                        'mx-2 flex items-start gap-3 rounded-xl px-3 py-3 text-left transition-colors',
                                        active
                                            ? 'bg-accent'
                                            : 'hover:bg-accent/60',
                                    )}
                                >
                                    <span
                                        className={cn(
                                            'mt-0.5 flex size-9 shrink-0 items-center justify-center rounded-lg text-white',
                                            active
                                                ? 'bg-bauhaus-blue'
                                                : 'bg-[#1C1B17]',
                                        )}
                                    >
                                        <Icon
                                            aria-hidden="true"
                                            className="size-4.5"
                                        />
                                    </span>
                                    <span className="min-w-0 flex-1">
                                        <span className="flex items-center justify-between gap-2">
                                            <span className="truncate text-sm font-medium">
                                                {conversation.otherPartyName}
                                            </span>
                                            <span className="shrink-0 text-xs text-muted-foreground">
                                                {conversation.updatedAtLabel}
                                            </span>
                                        </span>
                                        <span className="block text-xs text-muted-foreground">
                                            {conversation.contextLabel}
                                        </span>
                                        <span className="mt-0.5 flex items-center gap-2 text-sm text-muted-foreground">
                                            <span className="truncate">
                                                {conversation.preview}
                                            </span>
                                            {conversation.unreadCount > 0 ? (
                                                <span
                                                    aria-label={`${conversation.unreadCount} unread`}
                                                    className="flex min-w-5 shrink-0 items-center justify-center rounded-full bg-primary px-1 text-xs font-semibold text-primary-foreground"
                                                >
                                                    {conversation.unreadCount}
                                                </span>
                                            ) : null}
                                        </span>
                                    </span>
                                </button>
                            );
                        })}
                    </Card>

                    {selected ? (
                        <Card
                            className={cn(
                                'flex min-w-0 flex-col py-0',
                                !mobileThreadOpen && 'hidden lg:flex',
                            )}
                        >
                            <div className="border-b px-5 py-4">
                                <div className="mb-2 lg:hidden">
                                    <Button
                                        type="button"
                                        variant="ghost"
                                        size="sm"
                                        onClick={() =>
                                            setMobileThreadOpen(false)
                                        }
                                    >
                                        <ArrowLeft aria-hidden="true" />
                                        Back to conversations
                                    </Button>
                                </div>
                                <p className="font-semibold">
                                    {selected.otherPartyName}
                                </p>
                                <p className="text-sm text-muted-foreground">
                                    {selected.contextLabel}
                                </p>
                            </div>

                            <div className="flex flex-col gap-3 px-5 py-4">
                                {(selected.messages ?? []).map((message) => {
                                    const mine =
                                        message.senderRole === 'customer';

                                    return (
                                        <div
                                            key={message.id}
                                            className={cn(
                                                'flex max-w-[85%] flex-col gap-1 sm:max-w-[70%]',
                                                mine
                                                    ? 'items-end self-end'
                                                    : 'items-start',
                                            )}
                                        >
                                            <div
                                                className={cn(
                                                    'rounded-2xl px-4 py-2.5 text-sm text-pretty',
                                                    mine
                                                        ? 'rounded-br-md bg-primary text-primary-foreground'
                                                        : 'rounded-bl-md bg-muted',
                                                )}
                                            >
                                                {message.body}
                                            </div>
                                            <span className="px-1 text-xs text-muted-foreground">
                                                {mine
                                                    ? `You · ${message.sentAtLabel}`
                                                    : `${message.senderName} · ${message.sentAtLabel}`}
                                            </span>
                                        </div>
                                    );
                                })}
                                <p className="text-xs text-muted-foreground">
                                    Sending here is prototype-only (local
                                    state). In the live product messages persist
                                    in MySQL and arrive in real time via Reverb.
                                    Provider-internal notes never appear in this
                                    conversation.
                                </p>
                            </div>

                            <form
                                onSubmit={handleSend}
                                className="mt-auto flex flex-col gap-2 border-t px-4 py-3"
                            >
                                <div className="flex items-end gap-2">
                                    <label
                                        htmlFor="message-draft"
                                        className="sr-only"
                                    >
                                        Message {selected.otherPartyName}
                                    </label>
                                    <textarea
                                        id="message-draft"
                                        value={draft}
                                        onChange={(event) =>
                                            setDraft(event.target.value)
                                        }
                                        rows={2}
                                        placeholder={`Message ${selected.otherPartyName.split(' ')[0]}…`}
                                        className="min-w-0 flex-1 rounded-lg border border-input bg-white px-3 py-2 text-sm shadow-sm outline-none placeholder:text-muted-foreground focus-visible:ring-[3px] focus-visible:ring-ring"
                                    />
                                    <Button
                                        type="submit"
                                        disabled={!draft.trim()}
                                    >
                                        <Send aria-hidden="true" />
                                        Send
                                    </Button>
                                </div>
                                <div className="flex items-center justify-between">
                                    <span className="text-xs text-muted-foreground">
                                        Signed in as {myFirstName} (customer
                                        demo)
                                    </span>
                                    {reported ? (
                                        <span className="text-sm text-emerald-700 dark:text-emerald-300">
                                            Reported to support (prototype)
                                        </span>
                                    ) : (
                                        <Button
                                            type="button"
                                            variant="ghost"
                                            size="sm"
                                            onClick={() => setReported(true)}
                                        >
                                            Report conversation
                                        </Button>
                                    )}
                                </div>
                            </form>
                        </Card>
                    ) : (
                        <Card className="px-5 py-10 text-center">
                            <p className="text-sm text-muted-foreground">
                                No conversations yet. Start from an inquiry,
                                order or appointment.
                            </p>
                        </Card>
                    )}
                </div>
            </div>
        </>
    );
}
