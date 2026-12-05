import { Head, Link } from '@inertiajs/react';
import { ArrowRight } from 'lucide-react';
import { useMemo, useState } from 'react';
import { PageHeader } from '@/components/marketplace/page-header';
import { SearchFilterBar } from '@/components/marketplace/search-filter-bar';
import { StatusBadge } from '@/components/marketplace/status-badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { mockOrders } from '@/data/mock';
import { formatMoney } from '@/types/marketplace';

export default function AdminOrders() {
    const [query, setQuery] = useState('');

    const results = useMemo(() => {
        const term = query.trim().toLowerCase();

        return mockOrders.filter(
            (order) =>
                !term ||
                [
                    order.orderNumber,
                    order.serviceName,
                    order.customerName,
                    order.providerName,
                ]
                    .join(' ')
                    .toLowerCase()
                    .includes(term),
        );
    }, [query]);

    return (
        <>
            <Head title="Service orders" />
            <div className="flex flex-col gap-6">
                <PageHeader
                    title="Service orders"
                    description="All service orders across the platform. Internal provider notes remain private — admin case access is for authorised support only."
                />

                <SearchFilterBar
                    query={query}
                    onQueryChange={setQuery}
                    placeholder="Search by order number, customer, provider or service…"
                />

                <div className="flex flex-col gap-3">
                    {results.map((order) => (
                        <Card key={order.id} className="py-0">
                            <CardContent className="flex flex-col gap-2 px-5 py-4 sm:flex-row sm:items-center">
                                <div className="min-w-0 flex-1">
                                    <p className="font-medium text-pretty">
                                        {order.serviceName}
                                    </p>
                                    <p className="text-sm text-pretty text-muted-foreground">
                                        {order.orderNumber} ·{' '}
                                        {order.customerName} ·{' '}
                                        {order.providerName} · Started{' '}
                                        {order.createdAt}
                                    </p>
                                </div>
                                <span className="font-medium">
                                    {order.amount !== null
                                        ? formatMoney(
                                              order.amount,
                                              order.currency,
                                          )
                                        : 'Price on quote'}
                                </span>
                                <StatusBadge status={order.status} />
                                <Button size="sm" variant="outline" asChild>
                                    <Link href={`/provider/orders/${order.id}`}>
                                        Open case
                                        <ArrowRight aria-hidden="true" />
                                    </Link>
                                </Button>
                            </CardContent>
                        </Card>
                    ))}
                    {results.length === 0 ? (
                        <p className="text-sm text-muted-foreground">
                            No orders match your search.
                        </p>
                    ) : null}
                </div>
            </div>
        </>
    );
}
