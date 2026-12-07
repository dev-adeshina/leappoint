import { Head, Link } from '@inertiajs/react';
import { AlertTriangle, ArrowRight, SearchX } from 'lucide-react';
import { useMemo, useState } from 'react';
import { EmptyState } from '@/components/marketplace/empty-state';
import { PageHeader } from '@/components/marketplace/page-header';
import { SearchFilterBar } from '@/components/marketplace/search-filter-bar';
import { StatusBadge } from '@/components/marketplace/status-badge';
import { Avatar, AvatarFallback } from '@/components/ui/avatar';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { cn } from '@/lib/utils';
import { formatMoney } from '@/types/marketplace';
import type { ServiceOrder } from '@/types/marketplace';

type Filter = 'all' | 'progress' | 'attention' | 'done';

const filters: { id: Filter; label: string }[] = [
    { id: 'all', label: 'All orders' },
    { id: 'progress', label: 'In progress' },
    { id: 'attention', label: 'Waiting for customer' },
    { id: 'done', label: 'Completed' },
];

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

export default function ProviderOrders({ orders }: { orders: ServiceOrder[] }) {
    const [query, setQuery] = useState('');
    const [filter, setFilter] = useState<Filter>('all');

    const myOrders = orders;

    const results = useMemo(() => {
        const term = query.trim().toLowerCase();

        return myOrders.filter((order) => {
            const matchesTerm =
                !term ||
                [order.orderNumber, order.serviceName, order.customerName]
                    .join(' ')
                    .toLowerCase()
                    .includes(term);
            const matchesFilter =
                filter === 'all' ||
                (filter === 'progress' &&
                    (order.status === 'in_progress' ||
                        order.status === 'quote_sent' ||
                        order.status === 'awaiting_payment')) ||
                (filter === 'attention' &&
                    (order.status === 'waiting_for_customer' ||
                        order.status === 'waiting_external')) ||
                (filter === 'done' && order.status === 'completed');

            return matchesTerm && matchesFilter;
        });
    }, [myOrders, query, filter]);

    return (
        <>
            <Head title="Service orders" />
            <div className="flex flex-col gap-6">
                <PageHeader
                    title="Service orders"
                    description="Cases for your organisation — open a case to update milestones and message the customer."
                />

                <SearchFilterBar
                    query={query}
                    onQueryChange={setQuery}
                    placeholder="Search by customer, service or order number…"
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
                                    ? 'border-[#111317] bg-[#111317] text-white'
                                    : 'text-muted-foreground hover:border-[#111317]/40 hover:text-foreground',
                            )}
                        >
                            {item.label}
                        </button>
                    ))}
                </div>

                <div className="flex flex-col gap-3">
                    {results.length > 0 ? (
                        results.map((order) => {
                            const progress = progressFor(order);
                            const needsCustomer = order.milestones.some(
                                (milestone) =>
                                    milestone.visibility === 'customer' &&
                                    milestone.state === 'waiting_for_you',
                            );

                            return (
                                <Card
                                    key={order.id}
                                    className="py-0 transition-all hover:border-[#111317]/50 hover:shadow-[6px_6px_0_0_var(--ink)]"
                                >
                                    <CardContent className="flex flex-col gap-3 px-5 py-4">
                                        <div className="flex flex-wrap items-start justify-between gap-2">
                                            <div className="flex min-w-0 items-center gap-3">
                                                <Avatar className="size-10 shrink-0">
                                                    <AvatarFallback className="bg-[#111317] font-semibold text-white">
                                                        {initials(
                                                            order.customerName,
                                                        )}
                                                    </AvatarFallback>
                                                </Avatar>
                                                <div className="min-w-0">
                                                    <p className="font-medium text-pretty">
                                                        {order.serviceName}
                                                    </p>
                                                    <p className="text-sm text-muted-foreground">
                                                        {order.customerName} ·{' '}
                                                        {order.orderNumber} ·
                                                        Started{' '}
                                                        {order.createdAt}
                                                        {order.amount !== null
                                                            ? ` · ${formatMoney(order.amount, order.currency)}`
                                                            : ' · Price on quote'}
                                                    </p>
                                                </div>
                                            </div>
                                            <StatusBadge
                                                status={order.status}
                                            />
                                        </div>

                                        {needsCustomer ? (
                                            <p className="flex items-center gap-1.5 text-sm font-medium text-amber-700 dark:text-amber-300">
                                                <AlertTriangle
                                                    aria-hidden="true"
                                                    className="size-4 shrink-0"
                                                />
                                                Waiting for customer information
                                            </p>
                                        ) : null}

                                        <div className="flex items-center gap-3">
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
                                            <Button
                                                size="sm"
                                                variant="outline"
                                                asChild
                                            >
                                                <Link
                                                    href={`/provider/orders/${order.id}`}
                                                >
                                                    Open case
                                                    <ArrowRight aria-hidden="true" />
                                                </Link>
                                            </Button>
                                        </div>
                                    </CardContent>
                                </Card>
                            );
                        })
                    ) : (
                        <EmptyState
                            icon={SearchX}
                            title="No orders match this view"
                            description="Try a different search or filter — your cases will reappear here."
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
            </div>
        </>
    );
}
