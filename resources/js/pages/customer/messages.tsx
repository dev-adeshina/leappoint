import { Form, Head, Link, router, usePage } from '@inertiajs/react';
import {
    ArrowLeft,
    CalendarDays,
    FolderOpen,
    Inbox,
    Plane,
    Paperclip,
    Send,
} from 'lucide-react';
import { useEffect, useState } from 'react';
import { PageHeader } from '@/components/marketplace/page-header';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { Spinner } from '@/components/ui/spinner';
import { echo } from '@/echo';
import type { BroadcastedMessage } from '@/echo';
import { cn } from '@/lib/utils';
import { AttachmentList } from '@/components/marketplace/attachment-list';
import type { Conversation } from '@/types/marketplace';

const contextIcons: Record<Conversation['contextType'], typeof Inbox> = {
    inquiry: Inbox,
    service_order: FolderOpen,
    appointment: CalendarDays,
    booking: Plane,
};

export default function CustomerMessages({
    conversations: conversationsProp,
}: {
    conversations: Conversation[];
}) {
    const { auth } = usePage().props;
    const { url } = usePage();
    const initialConversation = new URLSearchParams(
        url.split('?')[1] ?? '',
    ).get('conversation');
    const [conversations, setConversations] = useState(conversationsProp);
    const [selectedId, setSelectedId] = useState<string>(
        conversationsProp.some((item) => item.id === initialConversation)
            ? (initialConversation as string)
            : (conversationsProp[0]?.id ?? ''),
    );
    const [mobileThreadOpen, setMobileThreadOpen] = useState(false);
    const [attachmentName, setAttachmentName] = useState<string | null>(null);

    const selected = conversations.find((item) => item.id === selectedId);
    const currentUserId = auth?.user?.id;

    useEffect(() => {
        setConversations(conversationsProp);
    }, [conversationsProp]);

    const selectConversation = (id: string) => {
        setSelectedId(id);
        setMobileThreadOpen(true);
        setConversations((current) =>
            current.map((item) =>
                item.id === id ? { ...item, unreadCount: 0 } : item,
            ),
        );
        router.post(
            `/customer/messages/${id}/read`,
            {},
            { preserveState: true, preserveScroll: true },
        );
    };

    useEffect(() => {
        const client = echo;

        if (!client || !selectedId) {
            return;
        }

        const channel = client.private(`conversation.${selectedId}`);

        channel.listen('.message.sent', (payload: BroadcastedMessage) => {
            setConversations((current) =>
                current.map((conversation) => {
                    if (conversation.id !== selectedId) {
                        return conversation;
                    }

                    if (
                        (conversation.messages ?? []).some(
                            (m) => m.id === payload.id,
                        )
                    ) {
                        return conversation;
                    }

                    return {
                        ...conversation,
                        preview:
                            payload.body ||
                            (payload.attachments?.[0]
                                ? `Attachment · ${payload.attachments[0].name}`
                                : ''),
                        updatedAtLabel: payload.createdAtLabel,
                        messages: [
                            ...(conversation.messages ?? []),
                            {
                                id: payload.id,
                                senderName: payload.senderName,
                                senderRole:
                                    payload.senderId === currentUserId
                                        ? ('customer' as const)
                                        : ('provider' as const),
                                body: payload.body,
                                attachments: payload.attachments ?? [],
                                sentAtLabel: payload.createdAtLabel,
                            },
                        ],
                    };
                }),
            );
        });

        return () => {
            client.leave(`conversation.${selectedId}`);
        };
    }, [selectedId, currentUserId]);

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
                                                : 'bg-[#111317]',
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
                        {conversations.length === 0 ? (
                            <p className="px-4 py-6 text-sm text-muted-foreground">
                                No conversations yet. Start from an inquiry,
                                order or appointment.
                            </p>
                        ) : null}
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
                                <Link
                                    href={`/customer/support?relatedConversation=${selected.id}`}
                                    className="text-xs font-medium text-muted-foreground underline-offset-4 hover:text-foreground hover:underline"
                                >
                                    Report this conversation
                                </Link>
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
                                            {message.body ? (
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
                                            ) : null}
                                            <AttachmentList
                                                attachments={
                                                    message.attachments ?? []
                                                }
                                            />
                                            <span className="px-1 text-xs text-muted-foreground">
                                                {mine
                                                    ? `You · ${message.sentAtLabel}`
                                                    : `${message.senderName} · ${message.sentAtLabel}`}
                                            </span>
                                        </div>
                                    );
                                })}
                                <p className="text-xs text-muted-foreground">
                                    Messages persist in your account history and
                                    arrive in real time. Provider-internal notes
                                    never appear in this conversation.
                                </p>
                            </div>

                            <Form
                                action={`/customer/messages/${selected.id}`}
                                method="post"
                                disableWhileProcessing
                                resetOnSuccess
                                onSuccess={() => setAttachmentName(null)}
                                className="mt-auto border-t px-4 py-3"
                            >
                                {({ processing, errors }) => (
                                    <div className="flex flex-col gap-2">
                                        <div className="flex items-end gap-2">
                                            <div className="flex flex-col items-center gap-1">
                                                <input
                                                    id="customer-attachment"
                                                    type="file"
                                                    name="attachment"
                                                    accept=".pdf,.png,.jpg,.jpeg,.webp,.doc,.docx,.xls,.xlsx,.txt"
                                                    className="sr-only"
                                                    onChange={(event) =>
                                                        setAttachmentName(
                                                            event.target
                                                                .files?.[0]
                                                                ?.name ?? null,
                                                        )
                                                    }
                                                />
                                                <label
                                                    htmlFor="customer-attachment"
                                                    aria-label="Attach a file"
                                                    className="flex size-10 cursor-pointer items-center justify-center rounded-lg border border-input bg-white text-muted-foreground transition-colors hover:text-foreground"
                                                >
                                                    <Paperclip
                                                        aria-hidden="true"
                                                        className="size-4"
                                                    />
                                                </label>
                                            </div>
                                            <label
                                                htmlFor="message-body"
                                                className="sr-only"
                                            >
                                                Message{' '}
                                                {selected.otherPartyName}
                                            </label>
                                            <textarea
                                                id="message-body"
                                                name="body"
                                                rows={2}
                                                placeholder={`Message ${selected.otherPartyName.split(' ')[0]}…`}
                                                className="min-w-0 flex-1 rounded-lg border border-input bg-white px-3 py-2 text-sm shadow-sm outline-none placeholder:text-muted-foreground focus-visible:ring-[3px] focus-visible:ring-ring"
                                                aria-invalid={Boolean(
                                                    errors.body,
                                                )}
                                            />
                                            <Button
                                                type="submit"
                                                disabled={processing}
                                            >
                                                {processing && <Spinner />}
                                                <Send aria-hidden="true" />
                                                Send
                                            </Button>
                                        </div>
                                        {errors.body ? (
                                            <p
                                                role="alert"
                                                className="text-sm text-red-600 dark:text-red-400"
                                            >
                                                {errors.body}
                                            </p>
                                        ) : null}
                                        {attachmentName ? (
                                            <p className="text-xs text-muted-foreground">
                                                Attached: {attachmentName}
                                            </p>
                                        ) : null}
                                        {errors.attachment ? (
                                            <p
                                                role="alert"
                                                className="text-sm text-red-600 dark:text-red-400"
                                            >
                                                {errors.attachment}
                                            </p>
                                        ) : null}
                                        <div className="flex items-center justify-between">
                                            <span className="text-xs text-muted-foreground">
                                                Signed in as{' '}
                                                {auth?.user?.name ?? 'customer'}
                                            </span>
                                            <Button
                                                size="sm"
                                                variant="ghost"
                                                asChild
                                            >
                                                <Link
                                                    href={`/customer/support?relatedConversation=${selected.id}`}
                                                >
                                                    Report conversation
                                                </Link>
                                            </Button>
                                        </div>
                                    </div>
                                )}
                            </Form>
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
