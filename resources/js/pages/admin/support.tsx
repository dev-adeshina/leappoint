import { Head, Link } from '@inertiajs/react';
import { ArrowRight } from 'lucide-react';
import { useMemo, useState } from 'react';
import { PageHeader } from '@/components/marketplace/page-header';
import { SearchFilterBar } from '@/components/marketplace/search-filter-bar';
import { StatusBadge } from '@/components/marketplace/status-badge';
import { Avatar, AvatarFallback } from '@/components/ui/avatar';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { cn } from '@/lib/utils';
import { mockSupportCases } from '@/data/mock';
import type { SupportCase } from '@/types/marketplace';

type Filter = 'all' | SupportCase['status'];

const filters: { id: Filter; label: string }[] = [
    { id: 'all', label: 'All cases' },
    { id: 'open', label: 'Open' },
    { id: 'in_progress', label: 'In progress' },
    { id: 'resolved', label: 'Resolved' },
];

function initials(name: string): string {
    return name
        .split(' ')
        .map((part) => part[0])
        .slice(0, 2)
        .join('')
        .toUpperCase();
}

export default function AdminSupport() {
    const [query, setQuery] = useState('');
    const [filter, setFilter] = useState<Filter>('all');

    const results = useMemo(() => {
        const term = query.trim().toLowerCase();

        return mockSupportCases.filter((supportCase) => {
            const matchesTerm =
                !term ||
                [
                    supportCase.subject,
                    supportCase.openedByName,
                    supportCase.relatedLabel,
                ]
                    .join(' ')
                    .toLowerCase()
                    .includes(term);
            const matchesFilter =
                filter === 'all' || supportCase.status === filter;

            return matchesTerm && matchesFilter;
        });
    }, [query, filter]);

    return (
        <>
            <Head title="Support cases" />
            <div className="flex flex-col gap-6">
                <PageHeader
                    title="Support cases"
                    description="Reports, support requests and disputes. Access to related conversations is limited to authorised support work and is audited."
                />

                <SearchFilterBar
                    query={query}
                    onQueryChange={setQuery}
                    placeholder="Search cases…"
                />

                <div
                    role="group"
                    aria-label="Filter support cases"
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
                    {results.map((supportCase) => (
                        <Card key={supportCase.id} className="py-0">
                            <CardContent className="flex flex-col gap-3 px-5 py-4 sm:flex-row sm:items-center">
                                <Avatar className="size-10 shrink-0">
                                    <AvatarFallback className="bg-[#1C1B17] font-semibold text-white">
                                        {initials(supportCase.openedByName)}
                                    </AvatarFallback>
                                </Avatar>
                                <div className="min-w-0 flex-1">
                                    <p className="font-medium text-pretty">
                                        {supportCase.subject}
                                    </p>
                                    <p className="text-sm text-pretty text-muted-foreground">
                                        {supportCase.openedByName} ·{' '}
                                        {supportCase.relatedLabel} ·{' '}
                                        {supportCase.createdAtLabel}
                                    </p>
                                </div>
                                <StatusBadge status={supportCase.status} />
                                <Button size="sm" variant="outline" asChild>
                                    <Link
                                        href={`/admin/support/${supportCase.id}`}
                                    >
                                        Open case
                                        <ArrowRight aria-hidden="true" />
                                    </Link>
                                </Button>
                            </CardContent>
                        </Card>
                    ))}
                    {results.length === 0 ? (
                        <p className="text-sm text-muted-foreground">
                            No support cases match this view.
                        </p>
                    ) : null}
                </div>
            </div>
        </>
    );
}
