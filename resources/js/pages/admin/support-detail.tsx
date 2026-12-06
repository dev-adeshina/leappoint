import { Form, Head, Link, router } from '@inertiajs/react';
import { ArrowLeft, CheckCircle2, RotateCcw, Send } from 'lucide-react';
import { useState } from 'react';
import { ConfirmDialog } from '@/components/marketplace/confirm-dialog';
import { PageHeader } from '@/components/marketplace/page-header';
import { StatusBadge } from '@/components/marketplace/status-badge';
import { Button } from '@/components/ui/button';
import {
    Card,
    CardContent,
    CardDescription,
    CardHeader,
    CardTitle,
} from '@/components/ui/card';
import { Label } from '@/components/ui/label';
import { Spinner } from '@/components/ui/spinner';
import type { SupportCase } from '@/types/marketplace';

interface SupportReply {
    id: string;
    author: string;
    body: string;
    timeLabel: string;
}

export default function AdminSupportDetail({
    supportCase,
    replies,
    relatedOrder,
    relatedConversation,
}: {
    supportCase: SupportCase & { reference?: string; description?: string };
    replies: SupportReply[];
    relatedOrder: {
        id: string;
        orderNumber: string;
        serviceName: string;
        status: string;
    } | null;
    relatedConversation: {
        id: string;
        participants: string[];
        messages: {
            id: string;
            senderName: string;
            body: string;
            timeLabel: string;
        }[];
    } | null;
}) {
    const [confirmResolve, setConfirmResolve] = useState(false);

    const setStatus = (status: string) => {
        router.patch(
            `/admin/support/${supportCase.id}/status`,
            { status },
            { preserveState: true },
        );
    };

    return (
        <>
            <Head title={supportCase.subject} />
            <div className="flex flex-col gap-6">
                <Link
                    href="/admin/support"
                    className="inline-flex w-fit items-center gap-1.5 text-sm font-medium text-muted-foreground hover:text-foreground"
                >
                    <ArrowLeft aria-hidden="true" className="size-4" />
                    Back to support cases
                </Link>

                <PageHeader
                    title={supportCase.subject}
                    description={`Opened by ${supportCase.openedByName} · ${supportCase.createdAtLabel} · Related: ${supportCase.relatedLabel}${supportCase.reference ? ` · ${supportCase.reference}` : ''}`}
                    actions={<StatusBadge status={supportCase.status} />}
                />

                <div className="grid items-start gap-6 lg:grid-cols-[1.618fr_1fr]">
                    <div className="flex min-w-0 flex-col gap-6">
                        {supportCase.description ? (
                            <Card className="py-0">
                                <CardContent className="px-5 py-4">
                                    <p className="text-sm text-pretty">
                                        {supportCase.description}
                                    </p>
                                </CardContent>
                            </Card>
                        ) : null}

                        <Card className="py-0">
                            <CardHeader className="px-5 pt-5 pb-2">
                                <CardTitle className="text-base">
                                    Conversation
                                </CardTitle>
                                <CardDescription>
                                    Support access to customer conversations is
                                    for authorised purposes only and is
                                    audit-logged.
                                </CardDescription>
                            </CardHeader>
                            <CardContent className="flex flex-col gap-3 px-5 pb-5">
                                {replies.length > 0 ? (
                                    replies.map((reply) => (
                                        <div
                                            key={reply.id}
                                            className="rounded-xl bg-muted/60 px-4 py-3"
                                        >
                                            <p className="text-sm font-medium">
                                                {reply.author}
                                            </p>
                                            <p className="mt-1 text-sm text-pretty">
                                                {reply.body}
                                            </p>
                                            <p className="mt-1 text-xs text-muted-foreground">
                                                {reply.timeLabel}
                                            </p>
                                        </div>
                                    ))
                                ) : (
                                    <p className="text-sm text-muted-foreground">
                                        No replies yet.
                                    </p>
                                )}
                            </CardContent>
                        </Card>

                        {supportCase.status !== 'resolved' ? (
                            <Card className="py-0">
                                <CardContent className="px-5 py-5">
                                    <Form
                                        action={`/admin/support/${supportCase.id}/reply`}
                                        method="post"
                                        disableWhileProcessing
                                        resetOnSuccess
                                        className="flex flex-col gap-3"
                                    >
                                        {({ processing, errors }) => (
                                            <>
                                                <div className="grid gap-2">
                                                    <Label htmlFor="support-reply">
                                                        Reply
                                                    </Label>
                                                    <textarea
                                                        id="support-reply"
                                                        name="body"
                                                        required
                                                        rows={3}
                                                        placeholder="What have you checked, and what happens next?"
                                                        className="w-full rounded-lg border border-input bg-white px-3 py-2 text-sm shadow-sm outline-none placeholder:text-muted-foreground focus-visible:ring-[3px] focus-visible:ring-ring"
                                                        aria-invalid={Boolean(
                                                            errors.body,
                                                        )}
                                                    />
                                                    {errors.body ? (
                                                        <p
                                                            role="alert"
                                                            className="text-sm text-red-600 dark:text-red-400"
                                                        >
                                                            {errors.body}
                                                        </p>
                                                    ) : null}
                                                </div>
                                                <Button
                                                    type="submit"
                                                    disabled={processing}
                                                    className="w-fit bg-bauhaus-blue text-white shadow-[3px_3px_0_0_var(--ink)] hover:bg-[#173FA8]"
                                                >
                                                    {processing && <Spinner />}
                                                    <Send aria-hidden="true" />
                                                    Add response
                                                </Button>
                                            </>
                                        )}
                                    </Form>
                                </CardContent>
                            </Card>
                        ) : null}
                    </div>

                    <aside className="flex flex-col gap-4 lg:sticky lg:top-24">
                        <Card className="py-0">
                            <CardHeader className="px-5 pt-5 pb-2">
                                <CardTitle className="text-base">
                                    Case outcome
                                </CardTitle>
                            </CardHeader>
                            <CardContent className="flex flex-col gap-2 px-5 pb-5">
                                {supportCase.status === 'resolved' ? (
                                    <>
                                        <p className="flex items-center gap-2 text-sm font-medium text-emerald-700 dark:text-emerald-300">
                                            <CheckCircle2
                                                aria-hidden="true"
                                                className="size-4.5"
                                            />
                                            Resolved
                                        </p>
                                        <Button
                                            type="button"
                                            variant="outline"
                                            onClick={() => setStatus('open')}
                                        >
                                            <RotateCcw aria-hidden="true" />
                                            Reopen case
                                        </Button>
                                    </>
                                ) : (
                                    <>
                                        <Button
                                            type="button"
                                            onClick={() =>
                                                setConfirmResolve(true)
                                            }
                                        >
                                            Resolve case
                                        </Button>
                                        <Button
                                            type="button"
                                            variant="outline"
                                            onClick={() =>
                                                setStatus('in_progress')
                                            }
                                            disabled={
                                                supportCase.status ===
                                                'in_progress'
                                            }
                                        >
                                            Mark in progress
                                        </Button>
                                    </>
                                )}
                            </CardContent>
                        </Card>

                        {relatedOrder ? (
                            <Card className="py-0">
                                <CardHeader className="px-5 pt-5 pb-2">
                                    <CardTitle className="text-base">
                                        Related order
                                    </CardTitle>
                                </CardHeader>
                                <CardContent className="flex flex-col gap-2 px-5 pb-5 text-sm">
                                    <p className="font-medium text-pretty">
                                        {relatedOrder.serviceName}
                                    </p>
                                    <p className="text-muted-foreground">
                                        {relatedOrder.orderNumber}
                                    </p>
                                    <StatusBadge status={relatedOrder.status} />
                                    <Button
                                        variant="outline"
                                        size="sm"
                                        className="mt-1 w-fit"
                                        asChild
                                    >
                                        <Link
                                            href={`/provider/orders/${relatedOrder.id}`}
                                        >
                                            Open case workspace
                                        </Link>
                                    </Button>
                                </CardContent>
                            </Card>
                        ) : null}

                        {relatedConversation ? (
                            <Card className="py-0">
                                <CardHeader className="px-5 pt-5 pb-2">
                                    <CardTitle className="text-base">
                                        Related conversation
                                    </CardTitle>
                                    <CardDescription>
                                        Participants:{' '}
                                        {relatedConversation.participants.join(
                                            ', ',
                                        )}
                                        . Access is recorded in the audit log.
                                    </CardDescription>
                                </CardHeader>
                                <CardContent className="flex max-h-96 flex-col gap-2 overflow-y-auto px-5 pb-5 text-sm">
                                    {relatedConversation.messages.map(
                                        (message) => (
                                            <div
                                                key={message.id}
                                                className="border-b pb-2 last:border-0"
                                            >
                                                <p className="font-medium">
                                                    {message.senderName}{' '}
                                                    <span className="text-xs font-normal text-muted-foreground">
                                                        {message.timeLabel}
                                                    </span>
                                                </p>
                                                <p className="text-pretty">
                                                    {message.body}
                                                </p>
                                            </div>
                                        ),
                                    )}
                                </CardContent>
                            </Card>
                        ) : null}
                    </aside>
                </div>
            </div>

            <ConfirmDialog
                open={confirmResolve}
                onOpenChange={setConfirmResolve}
                title="Resolve this support case?"
                description="The customer will see the outcome in the live product, and the decision is recorded in the audit log."
                confirmLabel="Resolve case"
                onConfirm={() => setStatus('resolved')}
            />
        </>
    );
}
