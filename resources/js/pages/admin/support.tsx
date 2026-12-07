import { Head, Link, router } from '@inertiajs/react';
import { ArrowRight } from 'lucide-react';
import { useState } from 'react';
import { PageHeader } from '@/components/marketplace/page-header';
import { SearchFilterBar } from '@/components/marketplace/search-filter-bar';
import { StatusBadge } from '@/components/marketplace/status-badge';
import { Avatar, AvatarFallback } from '@/components/ui/avatar';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { cn } from '@/lib/utils';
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

export default function AdminSupport({
    cases,
    filters: initialFilters,
}: {
    cases: (SupportCase & { reference?: string })[];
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

        router.get('/admin/support', params, {
            preserveState: true,
            replace: true,
        });
    };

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
                    onSubmit={() => visit(query, filter)}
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
                    {cases.map((supportCase) => (
                        <Card key={supportCase.id} className="py-0">
                            <CardContent className="flex flex-col gap-3 px-5 py-4 sm:flex-row sm:items-center">
                                <Avatar className="size-10 shrink-0">
                                    <AvatarFallback className="bg-[#111317] font-semibold text-white">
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
                                        {supportCase.reference
                                            ? ` · ${supportCase.reference}`
                                            : ''}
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
                    {cases.length === 0 ? (
                        <p className="text-sm text-muted-foreground">
                            No support cases match this view.
                        </p>
                    ) : null}
                </div>
            </div>
        </>
    );
}
