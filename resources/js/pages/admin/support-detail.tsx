import { Head, Link } from '@inertiajs/react';
import { ArrowLeft, CheckCircle2, RotateCcw, Send } from 'lucide-react';
import { useState } from 'react';
import type { FormEvent } from 'react';
import { ConfirmDialog } from '@/components/marketplace/confirm-dialog';
import { EmptyState } from '@/components/marketplace/empty-state';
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
import { mockOrders, mockSupportCases } from '@/data/mock';
import type { SupportCase } from '@/types/marketplace';

interface SupportReply {
    id: string;
    author: string;
    body: string;
    timeLabel: string;
}

function formString(data: FormData, key: string): string {
    const value = data.get(key);

    return typeof value === 'string' ? value.trim() : '';
}

export default function AdminSupportDetail({ caseId }: { caseId: string }) {
    const supportCase = mockSupportCases.find((item) => item.id === caseId);
    const [status, setStatus] = useState<SupportCase['status'] | null>(null);
    const [confirmResolve, setConfirmResolve] = useState(false);
    const [replies, setReplies] = useState<SupportReply[]>([
        {
            id: 'reply-seed',
            author: 'Support agent (demo)',
            body: 'Thanks for reporting this — we are looking into it and will update you here. (Prototype thread.)',
            timeLabel: '4 Dec 2026',
        },
    ]);

    if (!supportCase) {
        return (
            <>
                <Head title="Case not found" />
                <EmptyState
                    title="Support case not found"
                    description="This support case is not available in the prototype data."
                    action={
                        <Button variant="outline" asChild>
                            <Link href="/admin/support">
                                Back to support cases
                            </Link>
                        </Button>
                    }
                />
            </>
        );
    }

    const currentStatus: SupportCase['status'] = status ?? supportCase.status;
    const relatedOrder = mockOrders.find((order) =>
        supportCase.relatedLabel.includes(order.orderNumber),
    );

    const handleReply = (event: FormEvent<HTMLFormElement>) => {
        event.preventDefault();
        const body = formString(new FormData(event.currentTarget), 'reply');

        if (!body) {
            return;
        }

        setReplies((current) => [
            ...current,
            {
                id: `reply-local-${Date.now()}`,
                author: 'Support agent (demo) — you',
                body,
                timeLabel: 'Just now (prototype)',
            },
        ]);
        event.currentTarget.reset();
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
                    description={`Opened by ${supportCase.openedByName} · ${supportCase.createdAtLabel} · Related: ${supportCase.relatedLabel}`}
                    actions={<StatusBadge status={currentStatus} />}
                />

                <div className="grid items-start gap-6 lg:grid-cols-[1.618fr_1fr]">
                    <div className="flex min-w-0 flex-col gap-6">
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
                                {replies.map((reply) => (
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
                                ))}
                            </CardContent>
                        </Card>

                        {currentStatus !== 'resolved' ? (
                            <Card className="py-0">
                                <CardContent className="px-5 py-5">
                                    <form
                                        onSubmit={handleReply}
                                        className="flex flex-col gap-3"
                                    >
                                        <div className="grid gap-2">
                                            <Label htmlFor="support-reply">
                                                Reply
                                            </Label>
                                            <textarea
                                                id="support-reply"
                                                name="reply"
                                                required
                                                rows={3}
                                                placeholder="What have you checked, and what happens next?"
                                                className="w-full rounded-lg border border-input bg-white px-3 py-2 text-sm shadow-sm outline-none placeholder:text-muted-foreground focus-visible:ring-[3px] focus-visible:ring-ring"
                                            />
                                        </div>
                                        <Button
                                            type="submit"
                                            className="w-fit bg-bauhaus-blue text-white shadow-[3px_3px_0_0_var(--ink)] hover:bg-[#173FA8]"
                                        >
                                            <Send aria-hidden="true" />
                                            Add response
                                        </Button>
                                        <p className="text-xs text-muted-foreground">
                                            Prototype: replies are local to this
                                            session.
                                        </p>
                                    </form>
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
                                {currentStatus === 'resolved' ? (
                                    <>
                                        <p className="flex items-center gap-2 text-sm font-medium text-emerald-700 dark:text-emerald-300">
                                            <CheckCircle2
                                                aria-hidden="true"
                                                className="size-4.5"
                                            />
                                            Resolved (prototype)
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
                                                currentStatus === 'in_progress'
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
                                        {relatedOrder.orderNumber} ·{' '}
                                        {relatedOrder.customerName} ·{' '}
                                        {relatedOrder.providerName}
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
