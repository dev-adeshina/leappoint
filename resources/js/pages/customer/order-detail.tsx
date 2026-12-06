import { Head, Link, usePage } from '@inertiajs/react';
import { AlertTriangle, ArrowLeft, MessageSquare } from 'lucide-react';
import { PageHeader } from '@/components/marketplace/page-header';
import { ProgressTimeline } from '@/components/marketplace/progress-timeline';
import { ReviewCard } from '@/components/marketplace/review-card';
import { ReviewForm } from '@/components/marketplace/review-form';
import {
    StatusBadge,
    getPaymentStatusLabel,
    getStatusLabel,
} from '@/components/marketplace/status-badge';
import { Button } from '@/components/ui/button';
import {
    Card,
    CardContent,
    CardDescription,
    CardHeader,
    CardTitle,
} from '@/components/ui/card';
import { formatMoney } from '@/types/marketplace';
import type { Review, ServiceOrder } from '@/types/marketplace';

interface OrderNote {
    id: string;
    text: string;
    meta: string;
}

export default function CustomerOrderDetail({
    order,
    notes,
    canReview = false,
    review = null,
}: {
    order: ServiceOrder;
    notes: OrderNote[];
    canReview?: boolean;
    review?: Review | null;
}) {
    const paymentError = (
        usePage().props.errors as { payment?: string } | undefined
    )?.payment;
    const milestones = order.milestones;
    const actionMilestone = milestones.find(
        (milestone) => milestone.state === 'waiting_for_you',
    );
    const updates =
        notes.length > 0
            ? notes
            : milestones
                  .filter((milestone) => milestone.updatedAt !== '—')
                  .slice()
                  .sort((a, b) => b.sequence - a.sequence)
                  .slice(0, 4)
                  .map((milestone) => ({
                      id: `milestone-${milestone.id}`,
                      text: `${milestone.name} — ${milestone.description}`,
                      meta: `${getStatusLabel(milestone.state)} · ${milestone.updatedAt} by ${milestone.updatedBy}`,
                  }));

    return (
        <>
            <Head title={`Order ${order.orderNumber}`} />
            <div className="flex flex-col gap-6">
                <Link
                    href="/customer/orders"
                    className="inline-flex w-fit items-center gap-1.5 text-sm font-medium text-muted-foreground hover:text-foreground"
                >
                    <ArrowLeft aria-hidden="true" className="size-4" />
                    Back to my services
                </Link>

                <PageHeader
                    title={order.serviceName}
                    description={`${order.providerName} · ${order.orderNumber} · Started ${order.createdAt}`}
                    actions={
                        <div className="flex flex-wrap items-center gap-2">
                            <StatusBadge status={order.status} />
                            <Button variant="outline" asChild>
                                <a href={`/customer/orders/${order.id}/export`}>
                                    Export CSV
                                </a>
                            </Button>
                        </div>
                    }
                />

                {paymentError ? (
                    <p
                        role="alert"
                        className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm font-medium text-red-700 dark:border-red-900 dark:bg-red-950 dark:text-red-300"
                    >
                        {paymentError}
                    </p>
                ) : null}

                {actionMilestone ? (
                    <div className="flex flex-col gap-3 rounded-2xl border border-amber-200 bg-amber-50 p-4 shadow-sm sm:flex-row sm:items-center dark:border-amber-900 dark:bg-amber-950">
                        <span className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-amber-500 text-white">
                            <AlertTriangle
                                aria-hidden="true"
                                className="size-5"
                            />
                        </span>
                        <div className="min-w-0 flex-1">
                            <p className="font-medium text-amber-950 dark:text-amber-100">
                                Action needed: {actionMilestone.name}
                            </p>
                            <p className="text-sm text-amber-900 dark:text-amber-200">
                                {actionMilestone.customerActionRequired}
                                {actionMilestone.dueEstimate
                                    ? ` ${actionMilestone.dueEstimate}.`
                                    : ''}
                            </p>
                        </div>
                        <Button size="sm" asChild>
                            <Link href="/customer/messages?conversation=conv-1">
                                Open conversation
                            </Link>
                        </Button>
                    </div>
                ) : null}

                <div className="grid items-start gap-6 lg:grid-cols-[1.618fr_1fr]">
                    <div className="flex min-w-0 flex-col gap-6">
                        <Card className="py-0">
                            <CardHeader className="gap-1 px-5 pt-5 pb-2">
                                <CardTitle>Case progress</CardTitle>
                                <CardDescription>
                                    Steps distinguish provider work from
                                    decisions by external authorities. Dates
                                    labelled estimates are not guarantees.
                                </CardDescription>
                            </CardHeader>
                            <CardContent className="px-5 pb-5">
                                <ProgressTimeline milestones={milestones} />
                            </CardContent>
                        </Card>

                        <Card className="py-0">
                            <CardHeader className="px-5 pt-5 pb-2">
                                <CardTitle className="text-base">
                                    Latest updates
                                </CardTitle>
                            </CardHeader>
                            <CardContent className="flex flex-col gap-3 px-5 pb-5">
                                {updates.length > 0 ? (
                                    updates.map((update) => (
                                        <div
                                            key={update.id}
                                            className="border-b pb-3 last:border-0 last:pb-0"
                                        >
                                            <p className="text-sm text-pretty">
                                                {update.text}
                                            </p>
                                            <p className="text-xs text-muted-foreground">
                                                {update.meta}
                                            </p>
                                        </div>
                                    ))
                                ) : (
                                    <p className="text-sm text-muted-foreground">
                                        No updates yet. Your provider’s updates
                                        will appear here.
                                    </p>
                                )}
                            </CardContent>
                        </Card>

                        {canReview ? (
                            <Card className="py-0">
                                <CardContent className="px-5 py-5">
                                    <ReviewForm
                                        reviewableType="order"
                                        reviewableId={order.id}
                                    />
                                </CardContent>
                            </Card>
                        ) : null}

                        {review ? (
                            <Card className="py-0">
                                <CardHeader className="px-5 pt-5 pb-2">
                                    <CardTitle className="text-base">
                                        Your review
                                    </CardTitle>
                                    <CardDescription>
                                        Status: {review.status}. Reviews are
                                        checked before they appear publicly.
                                    </CardDescription>
                                </CardHeader>
                                <CardContent className="px-5 pb-5">
                                    <ReviewCard review={review} />
                                </CardContent>
                            </Card>
                        ) : null}
                    </div>

                    <aside className="flex flex-col gap-4 lg:sticky lg:top-24">
                        <Card className="py-0">
                            <CardHeader className="px-5 pt-5 pb-2">
                                <CardTitle className="text-base">
                                    Order summary
                                </CardTitle>
                            </CardHeader>
                            <CardContent className="flex flex-col gap-3 px-5 pb-5 text-sm">
                                <dl className="flex flex-col gap-2.5">
                                    <div className="flex justify-between gap-3">
                                        <dt className="text-muted-foreground">
                                            Order
                                        </dt>
                                        <dd className="font-medium">
                                            {order.orderNumber}
                                        </dd>
                                    </div>
                                    <div className="flex justify-between gap-3">
                                        <dt className="text-muted-foreground">
                                            Provider
                                        </dt>
                                        <dd className="text-right font-medium text-pretty">
                                            {order.providerName}
                                        </dd>
                                    </div>
                                    <div className="flex justify-between gap-3">
                                        <dt className="text-muted-foreground">
                                            Amount
                                        </dt>
                                        <dd className="font-medium">
                                            {order.amount !== null
                                                ? formatMoney(
                                                      order.amount,
                                                      order.currency,
                                                  )
                                                : 'Price on quote'}
                                        </dd>
                                    </div>
                                    <div className="flex justify-between gap-3">
                                        <dt className="text-muted-foreground">
                                            Status
                                        </dt>
                                        <dd>
                                            <StatusBadge
                                                status={order.status}
                                            />
                                        </dd>
                                    </div>
                                    {order.paymentStatus ? (
                                        <div className="flex justify-between gap-3">
                                            <dt className="text-muted-foreground">
                                                Payment
                                            </dt>
                                            <dd>
                                                <StatusBadge
                                                    status={order.paymentStatus}
                                                    label={getPaymentStatusLabel(
                                                        order.paymentStatus,
                                                    )}
                                                />
                                            </dd>
                                        </div>
                                    ) : null}
                                </dl>
                                {order.status === 'awaiting_payment' &&
                                order.paymentId ? (
                                    <div className="border-t pt-3">
                                        <Button className="w-full" asChild>
                                            <a
                                                href={`/customer/payments/${order.paymentId}/checkout`}
                                            >
                                                Pay now to start your case
                                            </a>
                                        </Button>
                                        <p className="mt-2 text-xs text-pretty text-muted-foreground">
                                            Your case starts once payment is
                                            verified.
                                        </p>
                                    </div>
                                ) : null}
                                <p className="border-t pt-3 text-xs text-pretty text-muted-foreground">
                                    Providers offer assistance — the relevant
                                    authority makes the visa decision. Estimates
                                    are labelled as estimates.
                                </p>
                            </CardContent>
                        </Card>

                        <Card className="py-0">
                            <CardContent className="flex flex-col gap-2 px-5 py-5">
                                <Button asChild>
                                    <Link href="/customer/messages?conversation=conv-1">
                                        <MessageSquare aria-hidden="true" />
                                        Message{' '}
                                        {order.providerName.split(' ')[0]}
                                    </Link>
                                </Button>
                                <Button variant="outline" asChild>
                                    <Link
                                        href={`/providers/${order.providerId}#consultations`}
                                    >
                                        Book a consultation
                                    </Link>
                                </Button>
                            </CardContent>
                        </Card>
                    </aside>
                </div>
            </div>
        </>
    );
}
