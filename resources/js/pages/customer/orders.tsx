import { Head, Link } from '@inertiajs/react';
import { ArrowRight, SearchX } from 'lucide-react';
import { useMemo, useState } from 'react';
import { EmptyState } from '@/components/marketplace/empty-state';
import { PageHeader } from '@/components/marketplace/page-header';
import { SearchFilterBar } from '@/components/marketplace/search-filter-bar';
import { StatusBadge } from '@/components/marketplace/status-badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { cn } from '@/lib/utils';
import { formatMoney } from '@/types/marketplace';
import type { Inquiry, ServiceOrder } from '@/types/marketplace';

type Filter = 'all' | 'attention' | 'progress' | 'done';

const filters: { id: Filter; label: string }[] = [
    { id: 'all', label: 'All orders' },
    { id: 'attention', label: 'Needs your attention' },
    { id: 'progress', label: 'In progress' },
    { id: 'done', label: 'Completed' },
];

function matchesFilter(order: ServiceOrder, filter: Filter): boolean {
    switch (filter) {
        case 'attention':
            return (
                order.status === 'waiting_for_customer' ||
                order.status === 'new_inquiry' ||
                order.status === 'awaiting_provider'
            );
        case 'progress':
            return (
                order.status === 'in_progress' ||
                order.status === 'quote_sent' ||
                order.status === 'awaiting_payment' ||
                order.status === 'waiting_external'
            );
        case 'done':
            return order.status === 'completed' || order.status === 'cancelled';
        default:
            return true;
    }
}

function progressFor(order: ServiceOrder): number {
    const milestones = order.milestones.filter(
        (milestone) => milestone.visibility === 'customer',
    );

    if (milestones.length === 0) {
        return 0;
    }

    const done = milestones.filter(
        (milestone) =>
            milestone.state === 'completed' || milestone.state === 'skipped',
    ).length;

    return Math.round((done / milestones.length) * 100);
}

function initials(name: string): string {
    return name
        .split(' ')
        .map((part) => part[0])
        .slice(0, 2)
        .join('')
        .toUpperCase();
}

type InquiryRow = Inquiry & { quoteStatus?: string | null };

export default function CustomerOrders({
    orders,
    inquiries,
}: {
    orders: ServiceOrder[];
    inquiries: InquiryRow[];
}) {
    const [query, setQuery] = useState('');
    const [filter, setFilter] = useState<Filter>('all');

    const myOrders = orders;

    const results = useMemo(() => {
        const term = query.trim().toLowerCase();

        return myOrders.filter((order) => {
            const matchesTerm =
                !term ||
                [order.orderNumber, order.serviceName, order.providerName]
                    .join(' ')
                    .toLowerCase()
                    .includes(term);

            return matchesTerm && matchesFilter(order, filter);
        });
    }, [myOrders, query, filter]);

    return (
        <>
            <Head title="My services" />
            <div className="flex flex-col gap-6">
                <PageHeader
                    title="My services"
                    description="Your service orders, case progress and anything waiting on you — in one place."
                />

                <SearchFilterBar
                    query={query}
                    onQueryChange={setQuery}
                    placeholder="Search by service, provider or order number…"
                />

                <div
                    role="group"
                    aria-label="Filter orders"
                    className="flex flex-wrap gap-2"
                >
                    {filters.map((item) => (
                        <button
                            key={item.id}
                            type="button"
                            aria-pressed={filter === item.id}
                            onClick={() => setFilter(item.id)}
                            className={cn(
                                'rounded-full border px-3.5 py-1.5 text-sm font-medium transition-colors',
                                filter === item.id
                                    ? 'border-[#1C1B17] bg-[#1C1B17] text-white'
                                    : 'text-muted-foreground hover:border-[#1C1B17]/40 hover:text-foreground',
                            )}
                        >
                            {item.label}
                        </button>
                    ))}
                </div>

                {inquiries.length > 0 ? (
                    <section
                        aria-labelledby="my-inquiries"
                        className="flex flex-col gap-3"
                    >
                        <h2 id="my-inquiries" className="font-semibold">
                            Inquiries & quotes
                        </h2>
                        <div className="flex flex-col gap-3">
                            {inquiries.map((inquiry) => (
                                <Card key={inquiry.id} className="py-0">
                                    <CardContent className="flex flex-col gap-2 px-5 py-4 sm:flex-row sm:items-center">
                                        <div className="min-w-0 flex-1">
                                            <p className="font-medium text-pretty">
                                                {inquiry.subject}
                                            </p>
                                            <p className="text-sm text-pretty text-muted-foreground">
                                                {inquiry.providerName} ·{' '}
                                                {inquiry.reference} · Sent{' '}
                                                {inquiry.createdAtLabel}
                                            </p>
                                        </div>
                                        <StatusBadge status={inquiry.status} />
                                        {inquiry.quoteStatus === 'sent' ? (
                                            <StatusBadge
                                                status="quote_sent"
                                                label="Quote sent"
                                            />
                                        ) : null}
                                        <Button
                                            size="sm"
                                            variant="outline"
                                            asChild
                                        >
                                            <Link
                                                href={`/customer/inquiries/${inquiry.id}`}
                                            >
                                                View inquiry
                                                <ArrowRight aria-hidden="true" />
                                            </Link>
                                        </Button>
                                    </CardContent>
                                </Card>
                            ))}
                        </div>
                    </section>
                ) : null}

                <p aria-live="polite" className="text-sm text-muted-foreground">
                    {results.length} {results.length === 1 ? 'order' : 'orders'}{' '}
                    found
                </p>

                {results.length > 0 ? (
                    <div className="flex flex-col gap-4">
                        {results.map((order) => {
                            const progress = progressFor(order);

                            return (
                                <Card
                                    key={order.id}
                                    className="py-0 transition-all hover:border-[#1C1B17]/50 hover:shadow-[6px_6px_0_0_var(--ink)]"
                                >
                                    <CardHeader className="gap-1 px-5 pt-5 pb-2">
                                        <div className="flex flex-wrap items-center justify-between gap-2">
                                            <CardTitle className="flex items-center gap-2.5 text-base">
                                                <span
                                                    aria-hidden="true"
                                                    className="flex size-8 shrink-0 items-center justify-center rounded-lg bg-[#1C1B17] text-xs font-semibold text-white"
                                                >
                                                    {initials(
                                                        order.providerName,
                                                    )}
                                                </span>
                                                <span className="text-pretty">
                                                    {order.serviceName}
                                                </span>
                                            </CardTitle>
                                            <StatusBadge
                                                status={order.status}
                                            />
                                        </div>
                                    </CardHeader>
                                    <CardContent className="px-5 pb-5">
                                        <p className="text-sm text-muted-foreground">
                                            {order.providerName} ·{' '}
                                            {order.orderNumber} · Started{' '}
                                            {order.createdAt}
                                            {order.amount !== null
                                                ? ` · ${formatMoney(order.amount, order.currency)}`
                                                : ' · Price on quote'}
                                        </p>
                                        <div className="mt-3 flex items-center gap-3">
                                            <div
                                                role="progressbar"
                                                aria-valuenow={progress}
                                                aria-valuemin={0}
                                                aria-valuemax={100}
                                                aria-label={`${progress}% complete`}
                                                className="h-1.5 flex-1 overflow-hidden rounded-full bg-muted"
                                            >
                                                <div
                                                    className="h-full rounded-full bg-primary"
                                                    style={{
                                                        width: `${progress}%`,
                                                    }}
                                                />
                                            </div>
                                            <span className="text-sm font-medium">
                                                {progress}%
                                            </span>
                                        </div>
                                        <div className="mt-4">
                                            <Button
                                                size="sm"
                                                variant="outline"
                                                asChild
                                            >
                                                <Link
                                                    href={`/customer/orders/${order.id}`}
                                                >
                                                    Open case
                                                    <ArrowRight aria-hidden="true" />
                                                </Link>
                                            </Button>
                                        </div>
                                    </CardContent>
                                </Card>
                            );
                        })}
                    </div>
                ) : (
                    <EmptyState
                        icon={SearchX}
                        title="No orders match"
                        description="Try a different search or filter — your orders will reappear here."
                        action={
                            <Button
                                variant="outline"
                                onClick={() => {
                                    setQuery('');
                                    setFilter('all');
                                }}
                            >
                                Clear search and filters
                            </Button>
                        }
                    />
                )}
            </div>
        </>
    );
}
