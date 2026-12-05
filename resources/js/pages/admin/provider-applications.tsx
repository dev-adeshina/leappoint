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
import type {
    ProviderApplication,
    ProviderApplicationStatus,
} from '@/types/marketplace';

type Filter = 'all' | ProviderApplicationStatus;

const filters: { id: Filter; label: string }[] = [
    { id: 'all', label: 'All applications' },
    { id: 'pending', label: 'Pending review' },
    { id: 'info_requested', label: 'More info requested' },
    { id: 'approved', label: 'Approved' },
    { id: 'rejected', label: 'Rejected' },
];

function initials(name: string): string {
    return name
        .split(' ')
        .map((part) => part[0])
        .slice(0, 2)
        .join('')
        .toUpperCase();
}

export default function AdminProviderApplications({
    applications,
    filters: initialFilters,
}: {
    applications: ProviderApplication[];
    filters: { status: string; q: string };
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

        router.get('/admin/provider-applications', params, {
            preserveState: true,
            replace: true,
        });
    };

    return (
        <>
            <Head title="Provider applications" />
            <div className="flex flex-col gap-6">
                <PageHeader
                    title="Provider applications"
                    description="Review applications before any profile becomes public. Decisions are confirmed and recorded in the audit log."
                />

                <SearchFilterBar
                    query={query}
                    onQueryChange={setQuery}
                    onSubmit={() => visit(query, filter)}
                    placeholder="Search by business, contact or email…"
                />

                <div
                    role="group"
                    aria-label="Filter applications"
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
                                    ? 'border-[#1C1B17] bg-[#1C1B17] text-white'
                                    : 'text-muted-foreground hover:border-[#1C1B17]/40 hover:text-foreground',
                            )}
                        >
                            {item.label}
                        </button>
                    ))}
                </div>

                <div className="flex flex-col gap-3">
                    {applications.length > 0 ? (
                        applications.map((application) => (
                            <Card
                                key={application.id}
                                className="py-0 transition-all hover:border-[#1C1B17]/50 hover:shadow-[6px_6px_0_0_var(--ink)]"
                            >
                                <CardContent className="flex flex-col gap-3 px-5 py-4 sm:flex-row sm:items-center">
                                    <Avatar className="size-10 shrink-0">
                                        <AvatarFallback className="bg-[#1C1B17] font-semibold text-white">
                                            {initials(application.businessName)}
                                        </AvatarFallback>
                                    </Avatar>
                                    <div className="min-w-0 flex-1">
                                        <p className="font-medium text-pretty">
                                            {application.businessName}
                                        </p>
                                        <p className="text-sm text-pretty text-muted-foreground">
                                            {application.providerTypeLabel} ·{' '}
                                            {application.contactName} ·{' '}
                                            {application.location}
                                        </p>
                                        <p className="text-xs text-muted-foreground">
                                            Submitted{' '}
                                            {application.submittedAtLabel} ·{' '}
                                            {application.email}
                                        </p>
                                    </div>
                                    <div className="flex shrink-0 items-center gap-2">
                                        <StatusBadge
                                            status={application.status}
                                        />
                                        <Button
                                            size="sm"
                                            variant="outline"
                                            asChild
                                        >
                                            <Link
                                                href={`/admin/provider-applications/${application.id}`}
                                            >
                                                Review
                                                <ArrowRight aria-hidden="true" />
                                            </Link>
                                        </Button>
                                    </div>
                                </CardContent>
                            </Card>
                        ))
                    ) : (
                        <p className="text-sm text-muted-foreground">
                            No applications match this view.
                        </p>
                    )}
                </div>
            </div>
        </>
    );
}
