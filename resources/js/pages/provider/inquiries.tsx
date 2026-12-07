import { Head, Link, router } from '@inertiajs/react';
import { ArrowRight, SearchX } from 'lucide-react';
import { useState } from 'react';
import { EmptyState } from '@/components/marketplace/empty-state';
import { PageHeader } from '@/components/marketplace/page-header';
import { SearchFilterBar } from '@/components/marketplace/search-filter-bar';
import { StatusBadge } from '@/components/marketplace/status-badge';
import { Avatar, AvatarFallback } from '@/components/ui/avatar';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { cn } from '@/lib/utils';
import type { Inquiry } from '@/types/marketplace';

type Filter = 'all' | 'new' | 'quote_sent' | 'converted_to_order';

const filters: { id: Filter; label: string }[] = [
    { id: 'all', label: 'All inquiries' },
    { id: 'new', label: 'Needs response' },
    { id: 'quote_sent', label: 'Quote sent' },
    { id: 'converted_to_order', label: 'Converted to order' },
];

function initials(name: string): string {
    return name
        .split(' ')
        .map((part) => part[0])
        .slice(0, 2)
        .join('')
        .toUpperCase();
}

export default function ProviderInquiries({
    inquiries,
    filters: initialFilters,
}: {
    inquiries: Inquiry[];
    filters: { q: string; status: string };
}) {
    const [query, setQuery] = useState(initialFilters.q);
    const [filter, setFilter] = useState<Filter>(
        (filters.some((item) => item.id === initialFilters.status)
            ? initialFilters.status
            : 'all') as Filter,
    );

    const visit = (nextQuery: string, nextFilter: Filter) => {
        const params: Record<string, string> = {};

        if (nextQuery.trim()) {
            params.q = nextQuery.trim();
        }

        if (nextFilter !== 'all') {
            params.status = nextFilter;
        }

        router.get('/provider/inquiries', params, {
            preserveState: true,
            replace: true,
        });
    };

    const clearFilters = () => {
        setQuery('');
        setFilter('all');
        router.get(
            '/provider/inquiries',
            {},
            { preserveState: true, replace: true },
        );
    };

    return (
        <>
            <Head title="Inquiries" />
            <div className="flex flex-col gap-6">
                <PageHeader
                    title="Inquiries"
                    description="Customer inquiries waiting for your response, a quote, or follow-up."
                />

                <SearchFilterBar
                    query={query}
                    onQueryChange={setQuery}
                    onSubmit={() => visit(query, filter)}
                    placeholder="Search by customer, service or reference…"
                />

                <div
                    role="group"
                    aria-label="Filter inquiries"
                    className="flex flex-wrap gap-2"
                >
                    {filters.map((item) => (
                        <button
                            key={item.id}
                            type="button"
                            aria-pressed={filter === item.id}
                            onClick={() => {
                                setFilter(item.id);
                                visit(query, item.id);
                            }}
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
                    {inquiries.length > 0 ? (
                        inquiries.map((inquiry) => (
                            <Card
                                key={inquiry.id}
                                className="py-0 transition-all hover:border-[#111317]/50 hover:shadow-[6px_6px_0_0_var(--ink)]"
                            >
                                <CardContent className="flex flex-col gap-3 px-5 py-4 sm:flex-row sm:items-center">
                                    <Avatar className="size-10 shrink-0">
                                        <AvatarFallback className="bg-[#111317] font-semibold text-white">
                                            {initials(inquiry.customerName)}
                                        </AvatarFallback>
                                    </Avatar>
                                    <div className="min-w-0 flex-1">
                                        <p className="font-medium text-pretty">
                                            {inquiry.subject}
                                        </p>
                                        <p className="text-sm text-pretty text-muted-foreground">
                                            {inquiry.customerName} ·{' '}
                                            {inquiry.serviceName}
                                        </p>
                                        <p className="text-xs text-muted-foreground">
                                            {inquiry.reference} · Received{' '}
                                            {inquiry.createdAtLabel}
                                        </p>
                                    </div>
                                    <div className="flex shrink-0 items-center gap-2">
                                        <StatusBadge status={inquiry.status} />
                                        <Button
                                            size="sm"
                                            variant="outline"
                                            asChild
                                        >
                                            <Link
                                                href={`/provider/inquiries/${inquiry.id}`}
                                            >
                                                Open
                                                <ArrowRight aria-hidden="true" />
                                            </Link>
                                        </Button>
                                    </div>
                                </CardContent>
                            </Card>
                        ))
                    ) : (
                        <EmptyState
                            icon={SearchX}
                            title="No inquiries match this view"
                            description="Try a different search or filter — new inquiries will appear here."
                            action={
                                <Button
                                    variant="outline"
                                    onClick={clearFilters}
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
