import { Head, Link } from '@inertiajs/react';
import { ArrowRight, SearchX } from 'lucide-react';
import { useMemo, useState } from 'react';
import { EmptyState } from '@/components/marketplace/empty-state';
import { PageHeader } from '@/components/marketplace/page-header';
import { SearchFilterBar } from '@/components/marketplace/search-filter-bar';
import { StatusBadge } from '@/components/marketplace/status-badge';
import { Avatar, AvatarFallback } from '@/components/ui/avatar';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { cn } from '@/lib/utils';
import { mockInquiries } from '@/data/mock';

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

export default function ProviderInquiries() {
    const [query, setQuery] = useState('');
    const [filter, setFilter] = useState<Filter>('all');

    const results = useMemo(() => {
        const term = query.trim().toLowerCase();

        return mockInquiries.filter((inquiry) => {
            const matchesTerm =
                !term ||
                [
                    inquiry.reference,
                    inquiry.subject,
                    inquiry.customerName,
                    inquiry.serviceName,
                ]
                    .join(' ')
                    .toLowerCase()
                    .includes(term);
            const matchesFilter =
                filter === 'all' ||
                (filter === 'new' &&
                    (inquiry.status === 'new_inquiry' ||
                        inquiry.status === 'awaiting_provider')) ||
                inquiry.status === filter;

            return matchesTerm && matchesFilter;
        });
    }, [query, filter]);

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

                <div className="flex flex-col gap-3">
                    {results.length > 0 ? (
                        results.map((inquiry) => (
                            <Card
                                key={inquiry.id}
                                className="py-0 transition-all hover:border-[#1C1B17]/50 hover:shadow-[6px_6px_0_0_var(--ink)]"
                            >
                                <CardContent className="flex flex-col gap-3 px-5 py-4 sm:flex-row sm:items-center">
                                    <Avatar className="size-10 shrink-0">
                                        <AvatarFallback className="bg-[#1C1B17] font-semibold text-white">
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
