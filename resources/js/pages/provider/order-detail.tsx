import { Form, Head, Link, router } from '@inertiajs/react';
import {
    AlertTriangle,
    ArrowLeft,
    Ban,
    Check,
    Eye,
    EyeOff,
    Play,
    RotateCcw,
    SkipForward,
} from 'lucide-react';
import { AttachmentList } from '@/components/marketplace/attachment-list';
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
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Spinner } from '@/components/ui/spinner';
import { cn } from '@/lib/utils';
import { formatMoney } from '@/types/marketplace';
import type { MilestoneState, ServiceOrder } from '@/types/marketplace';

interface FeedItem {
    id: string;
    text: string;
    meta: string;
}

const textareaClasses =
    'border-input bg-white placeholder:text-muted-foreground focus-visible:ring-ring w-full rounded-lg border px-3 py-2 text-sm shadow-sm outline-none focus-visible:ring-[3px]';

function availableActions(
    state: MilestoneState,
): { label: string; next: MilestoneState; icon: typeof Play }[] {
    switch (state) {
        case 'not_started':
            return [{ label: 'Start', next: 'in_progress', icon: Play }];
        case 'in_progress':
        case 'waiting_for_you':
        case 'waiting_external':
            return [
                { label: 'Complete', next: 'completed', icon: Check },
                { label: 'Block', next: 'blocked', icon: Ban },
            ];
        case 'blocked':
            return [{ label: 'Resume', next: 'in_progress', icon: RotateCcw }];
        default:
            return [];
    }
}

export default function ProviderOrderDetail({
    order,
    customerUpdates,
    internalNotes,
    workflowTemplates,
}: {
    order: ServiceOrder;
    customerUpdates: FeedItem[];
    internalNotes: FeedItem[];
    workflowTemplates: { id: string; name: string }[];
}) {
    const applyMilestoneState = (id: string, state: MilestoneState) => {
        router.patch(
            `/provider/orders/milestones/${id}`,
            { state },
            { preserveState: true },
        );
    };

    return (
        <>
            <Head title={`Case ${order.orderNumber}`} />
            <div className="flex flex-col gap-6">
                <Link
                    href="/provider/orders"
                    className="inline-flex w-fit items-center gap-1.5 text-sm font-medium text-muted-foreground hover:text-foreground"
                >
                    <ArrowLeft aria-hidden="true" className="size-4" />
                    Back to service orders
                </Link>

                <PageHeader
                    title={order.serviceName}
                    description={`${order.customerName} · ${order.orderNumber} · Started ${order.createdAt}`}
                    actions={
                        <div className="flex flex-wrap items-center gap-2">
                            <StatusBadge status={order.status} />
                            <Button variant="outline" asChild>
                                <a href={`/provider/orders/${order.id}/export`}>
                                    Export CSV
                                </a>
                            </Button>
                            <Button
                                variant="outline"
                                type="button"
                                onClick={() => window.print()}
                            >
                                Print summary
                            </Button>
                        </div>
                    }
                />

                <div className="grid items-start gap-6 lg:grid-cols-[1.618fr_1fr]">
                    <div className="flex min-w-0 flex-col gap-6">
                        <Card className="py-0">
                            <CardHeader className="gap-1 px-5 pt-5 pb-2">
                                <CardTitle>Case milestones</CardTitle>
                                <CardDescription>
                                    Changes apply to this case only — the
                                    reusable template and other customers are
                                    untouched. Every change is recorded with who
                                    made it and when.
                                </CardDescription>
                            </CardHeader>
                            <CardContent className="flex flex-col gap-3 px-5 pb-5">
                                {order.milestones.length > 0 ? (
                                    order.milestones.map((milestone) => {
                                        const isInternal =
                                            milestone.visibility === 'internal';

                                        return (
                                            <div
                                                key={milestone.id}
                                                className={cn(
                                                    'rounded-xl border px-4 py-3',
                                                    isInternal &&
                                                        'border-dashed border-amber-300 bg-amber-50/60 dark:border-amber-800 dark:bg-amber-950/30',
                                                )}
                                            >
                                                <div className="flex flex-wrap items-center justify-between gap-2">
                                                    <p className="flex flex-wrap items-center gap-2 font-medium text-pretty">
                                                        {isInternal ? (
                                                            <EyeOff
                                                                aria-hidden="true"
                                                                className="size-4 shrink-0"
                                                            />
                                                        ) : (
                                                            <Eye
                                                                aria-hidden="true"
                                                                className="size-4 shrink-0"
                                                            />
                                                        )}
                                                        {milestone.name}
                                                    </p>
                                                    <div className="flex flex-wrap items-center gap-1.5">
                                                        <StatusBadge
                                                            status={
                                                                milestone.state
                                                            }
                                                        />
                                                        {isInternal ? (
                                                            <span className="rounded-full border border-dashed px-2 py-0.5 text-[11px] font-medium">
                                                                Internal
                                                            </span>
                                                        ) : null}
                                                    </div>
                                                </div>
                                                <p className="mt-1 text-sm text-pretty text-muted-foreground">
                                                    {milestone.description}
                                                </p>
                                                <p className="mt-1 text-xs text-muted-foreground">
                                                    {milestone.responsibleParty}{' '}
                                                    · {milestone.updatedAt}
                                                    {milestone.updatedAt !== '—'
                                                        ? ` by ${milestone.updatedBy}`
                                                        : ''}
                                                </p>
                                                {milestone.customerActionRequired ? (
                                                    <p className="mt-2 flex items-start gap-1.5 text-sm font-medium text-amber-700 dark:text-amber-300">
                                                        <AlertTriangle
                                                            aria-hidden="true"
                                                            className="mt-0.5 size-4 shrink-0"
                                                        />
                                                        Customer action:{' '}
                                                        {
                                                            milestone.customerActionRequired
                                                        }
                                                    </p>
                                                ) : null}
                                                <div className="mt-3">
                                                    <AttachmentList
                                                        attachments={
                                                            milestone.attachments ??
                                                            []
                                                        }
                                                    />
                                                </div>
                                                <Form
                                                    method="post"
                                                    action={`/provider/orders/milestones/${milestone.id}/attachments`}
                                                    disableWhileProcessing
                                                    className="mt-3 flex flex-wrap items-center gap-2"
                                                >
                                                    {({
                                                        processing,
                                                        errors,
                                                    }) => (
                                                        <>
                                                            <Input
                                                                type="file"
                                                                name="attachment"
                                                                required
                                                                accept=".pdf,.png,.jpg,.jpeg,.webp,.doc,.docx,.xls,.xlsx,.txt"
                                                                aria-label={`Attach a file to ${milestone.name}`}
                                                                className="h-9 w-56 text-xs"
                                                            />
                                                            <Button
                                                                type="submit"
                                                                size="sm"
                                                                variant="outline"
                                                                disabled={
                                                                    processing
                                                                }
                                                            >
                                                                Attach file
                                                            </Button>
                                                            {errors.attachment ? (
                                                                <span
                                                                    role="alert"
                                                                    className="w-full text-xs font-medium text-red-600"
                                                                >
                                                                    {
                                                                        errors.attachment
                                                                    }
                                                                </span>
                                                            ) : null}
                                                        </>
                                                    )}
                                                </Form>
                                                <div className="mt-3 flex flex-wrap gap-1.5">
                                                    {availableActions(
                                                        milestone.state,
                                                    ).map((action) => (
                                                        <Button
                                                            key={action.label}
                                                            type="button"
                                                            size="sm"
                                                            variant="outline"
                                                            onClick={() =>
                                                                applyMilestoneState(
                                                                    milestone.id,
                                                                    action.next,
                                                                )
                                                            }
                                                        >
                                                            <action.icon aria-hidden="true" />
                                                            {action.label}
                                                        </Button>
                                                    ))}
                                                    {milestone.state ===
                                                        'not_started' ||
                                                    milestone.state ===
                                                        'in_progress' ? (
                                                        <Button
                                                            type="button"
                                                            size="sm"
                                                            variant="ghost"
                                                            onClick={() =>
                                                                applyMilestoneState(
                                                                    milestone.id,
                                                                    'skipped',
                                                                )
                                                            }
                                                        >
                                                            <SkipForward aria-hidden="true" />
                                                            Skip
                                                        </Button>
                                                    ) : null}
                                                </div>
                                            </div>
                                        );
                                    })
                                ) : (
                                    <p className="text-sm text-muted-foreground">
                                        No milestones yet. Apply a workflow
                                        template below to start this case.
                                    </p>
                                )}
                            </CardContent>
                        </Card>

                        {workflowTemplates.length > 0 ? (
                            <Card className="py-0">
                                <CardHeader className="px-5 pt-5 pb-2">
                                    <CardTitle className="text-base">
                                        Apply a workflow template
                                    </CardTitle>
                                    <CardDescription>
                                        Appends the template's steps to this
                                        case. The template and other cases are
                                        not changed.
                                    </CardDescription>
                                </CardHeader>
                                <CardContent className="px-5 pb-6">
                                    <Form
                                        action={`/provider/orders/${order.id}/apply-template`}
                                        method="post"
                                        className="flex flex-col gap-3 sm:flex-row sm:items-end"
                                    >
                                        {({ processing }) => (
                                            <>
                                                <div className="grid flex-1 gap-2">
                                                    <Label htmlFor="apply-template">
                                                        Template
                                                    </Label>
                                                    <select
                                                        id="apply-template"
                                                        name="templateId"
                                                        className="h-11 w-full rounded-lg border border-input bg-white px-3 text-sm shadow-sm outline-none focus-visible:ring-[3px] focus-visible:ring-ring"
                                                    >
                                                        {workflowTemplates.map(
                                                            (template) => (
                                                                <option
                                                                    key={
                                                                        template.id
                                                                    }
                                                                    value={
                                                                        template.id
                                                                    }
                                                                >
                                                                    {
                                                                        template.name
                                                                    }
                                                                </option>
                                                            ),
                                                        )}
                                                    </select>
                                                </div>
                                                <Button
                                                    type="submit"
                                                    variant="outline"
                                                    disabled={processing}
                                                >
                                                    Apply template
                                                </Button>
                                            </>
                                        )}
                                    </Form>
                                </CardContent>
                            </Card>
                        ) : null}

                        <Card className="py-0">
                            <CardHeader className="px-5 pt-5 pb-2">
                                <CardTitle className="text-base">
                                    Send a customer-visible update
                                </CardTitle>
                                <CardDescription>
                                    The customer sees this in their case tracker
                                    and gets a notification.
                                </CardDescription>
                            </CardHeader>
                            <CardContent className="px-5 pb-6">
                                <Form
                                    action={`/provider/orders/${order.id}/customer-update`}
                                    method="post"
                                    disableWhileProcessing
                                    resetOnSuccess
                                    className="flex flex-col gap-3"
                                >
                                    {({ processing, errors }) => (
                                        <>
                                            <div className="grid gap-2">
                                                <Label htmlFor="customer-update">
                                                    Update
                                                </Label>
                                                <textarea
                                                    id="customer-update"
                                                    name="customerUpdate"
                                                    required
                                                    rows={3}
                                                    placeholder="e.g. We have submitted your application — next step is waiting for the decision (external authority)."
                                                    className={textareaClasses}
                                                    aria-invalid={Boolean(
                                                        errors.customerUpdate,
                                                    )}
                                                />
                                                {errors.customerUpdate ? (
                                                    <p
                                                        role="alert"
                                                        className="text-sm text-red-600 dark:text-red-400"
                                                    >
                                                        {errors.customerUpdate}
                                                    </p>
                                                ) : null}
                                            </div>
                                            <label className="flex items-center gap-2.5 text-sm">
                                                <input
                                                    type="checkbox"
                                                    name="actionRequired"
                                                    value="1"
                                                    className="size-4 rounded accent-primary"
                                                />
                                                This needs action from the
                                                customer
                                            </label>
                                            <Button
                                                type="submit"
                                                disabled={processing}
                                                className="w-fit bg-bauhaus-blue text-white shadow-[3px_3px_0_0_var(--ink)] hover:bg-[#173FA8]"
                                            >
                                                {processing && <Spinner />}
                                                <Eye aria-hidden="true" />
                                                Send customer update
                                            </Button>
                                        </>
                                    )}
                                </Form>

                                <div className="mt-5 flex flex-col gap-2 border-t pt-4">
                                    <p className="text-sm font-semibold">
                                        Sent updates
                                    </p>
                                    {customerUpdates.length > 0 ? (
                                        customerUpdates.map((update) => (
                                            <div
                                                key={update.id}
                                                className="text-sm"
                                            >
                                                <p className="text-pretty">
                                                    {update.text}
                                                </p>
                                                <p className="text-xs text-muted-foreground">
                                                    {update.meta}
                                                </p>
                                            </div>
                                        ))
                                    ) : (
                                        <p className="text-sm text-muted-foreground">
                                            No customer-visible updates sent
                                            yet.
                                        </p>
                                    )}
                                </div>
                            </CardContent>
                        </Card>

                        <Card className="border-dashed border-amber-400 py-0 dark:border-amber-700">
                            <CardHeader className="gap-1 px-5 pt-5 pb-2">
                                <CardTitle className="flex items-center gap-2 text-base">
                                    <EyeOff
                                        aria-hidden="true"
                                        className="size-5 text-amber-600 dark:text-amber-400"
                                    />
                                    Internal notes
                                    <span className="rounded-full border border-dashed px-2 py-0.5 text-[11px] font-medium">
                                        Not visible to customer
                                    </span>
                                </CardTitle>
                                <CardDescription>
                                    Only your team sees these. They are filtered
                                    on the server — compare with the customer
                                    view.
                                </CardDescription>
                            </CardHeader>
                            <CardContent className="px-5 pb-6">
                                <Form
                                    action={`/provider/orders/${order.id}/internal-note`}
                                    method="post"
                                    disableWhileProcessing
                                    resetOnSuccess
                                    className="flex flex-col gap-3"
                                >
                                    {({ processing, errors }) => (
                                        <>
                                            <div className="grid gap-2">
                                                <Label htmlFor="internal-note">
                                                    Internal note
                                                </Label>
                                                <textarea
                                                    id="internal-note"
                                                    name="internalNote"
                                                    required
                                                    rows={3}
                                                    placeholder="e.g. Chase the university finance office tomorrow; customer does not need to act."
                                                    className={textareaClasses}
                                                    aria-invalid={Boolean(
                                                        errors.internalNote,
                                                    )}
                                                />
                                                {errors.internalNote ? (
                                                    <p
                                                        role="alert"
                                                        className="text-sm text-red-600 dark:text-red-400"
                                                    >
                                                        {errors.internalNote}
                                                    </p>
                                                ) : null}
                                            </div>
                                            <Button
                                                type="submit"
                                                variant="outline"
                                                disabled={processing}
                                                className="w-fit"
                                            >
                                                {processing && <Spinner />}
                                                <EyeOff aria-hidden="true" />
                                                Add internal note
                                            </Button>
                                        </>
                                    )}
                                </Form>

                                <div className="mt-5 flex flex-col gap-2 border-t border-dashed pt-4">
                                    {internalNotes.length > 0 ? (
                                        internalNotes.map((note) => (
                                            <div
                                                key={note.id}
                                                className="rounded-lg bg-amber-50 px-3 py-2 text-sm dark:bg-amber-950/40"
                                            >
                                                <p className="text-pretty">
                                                    {note.text}
                                                </p>
                                                <p className="text-xs text-muted-foreground">
                                                    {note.meta}
                                                </p>
                                            </div>
                                        ))
                                    ) : (
                                        <p className="text-sm text-muted-foreground">
                                            No internal notes yet.
                                        </p>
                                    )}
                                </div>
                            </CardContent>
                        </Card>
                    </div>

                    <aside className="flex flex-col gap-4 lg:sticky lg:top-24">
                        <Card className="py-0">
                            <CardHeader className="px-5 pt-5 pb-2">
                                <CardTitle className="text-base">
                                    Order summary
                                </CardTitle>
                            </CardHeader>
                            <CardContent className="flex flex-col gap-2.5 px-5 pb-5 text-sm">
                                <div className="flex justify-between gap-3">
                                    <span className="text-muted-foreground">
                                        Customer
                                    </span>
                                    <span className="font-medium">
                                        {order.customerName}
                                    </span>
                                </div>
                                <div className="flex justify-between gap-3">
                                    <span className="text-muted-foreground">
                                        Order
                                    </span>
                                    <span className="font-medium">
                                        {order.orderNumber}
                                    </span>
                                </div>
                                <div className="flex justify-between gap-3">
                                    <span className="text-muted-foreground">
                                        Amount
                                    </span>
                                    <span className="font-medium">
                                        {order.amount !== null
                                            ? formatMoney(
                                                  order.amount,
                                                  order.currency,
                                              )
                                            : 'Price on quote'}
                                    </span>
                                </div>
                                <div className="flex justify-between gap-3">
                                    <span className="text-muted-foreground">
                                        Status
                                    </span>
                                    <StatusBadge status={order.status} />
                                </div>
                            </CardContent>
                        </Card>

                        <Card className="py-0">
                            <CardContent className="flex flex-col gap-2 px-5 py-5">
                                <Button asChild>
                                    <Link href="/provider/messages">
                                        Message customer
                                    </Link>
                                </Button>
                                <Button variant="outline" asChild>
                                    <Link href={`/customer/orders/${order.id}`}>
                                        View as customer
                                    </Link>
                                </Button>
                                <p className="text-xs text-pretty text-muted-foreground">
                                    “View as customer” proves internal notes and
                                    internal milestones never appear in the
                                    customer tracker.
                                </p>
                            </CardContent>
                        </Card>
                    </aside>
                </div>
            </div>
        </>
    );
}
