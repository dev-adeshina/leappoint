import { Head, router } from '@inertiajs/react';
import { ScrollText } from 'lucide-react';
import { useState } from 'react';
import { PageHeader } from '@/components/marketplace/page-header';
import { SearchFilterBar } from '@/components/marketplace/search-filter-bar';
import { Card, CardContent } from '@/components/ui/card';
import type { AuditEvent } from '@/types/marketplace';

export default function AdminAudit({
    events,
    query: initialQuery,
}: {
    events: AuditEvent[];
    query: string;
}) {
    const [query, setQuery] = useState(initialQuery);

    return (
        <>
            <Head title="Audit log" />
            <div className="flex flex-col gap-6">
                <PageHeader
                    title="Audit log"
                    description="A recorded trail of important account, provider, order and admin actions. Read-only."
                />

                <SearchFilterBar
                    query={query}
                    onQueryChange={setQuery}
                    onSubmit={() =>
                        router.get(
                            '/admin/audit',
                            query.trim() ? { q: query.trim() } : {},
                            { preserveState: true, replace: true },
                        )
                    }
                    placeholder="Search by actor, action or subject…"
                />

                <p aria-live="polite" className="text-sm text-muted-foreground">
                    {events.length} {events.length === 1 ? 'event' : 'events'}{' '}
                    found
                </p>

                <Card className="py-0">
                    <CardContent className="flex flex-col px-5 py-2">
                        {events.map((event) => (
                            <div
                                key={event.id}
                                className="flex items-start gap-3 border-b py-3.5 last:border-0"
                            >
                                <span className="mt-0.5 flex size-9 shrink-0 items-center justify-center rounded-lg bg-[#111317] text-white">
                                    <ScrollText
                                        aria-hidden="true"
                                        className="size-4.5"
                                    />
                                </span>
                                <div className="min-w-0">
                                    <p className="font-medium text-pretty">
                                        {event.action}
                                    </p>
                                    <p className="text-sm text-pretty text-muted-foreground">
                                        {event.subjectLabel}
                                    </p>
                                    <p className="mt-0.5 text-xs text-muted-foreground">
                                        {event.actorName} ·{' '}
                                        {event.createdAtLabel}
                                    </p>
                                </div>
                            </div>
                        ))}
                        {events.length === 0 ? (
                            <p className="py-6 text-center text-sm text-muted-foreground">
                                No audit events match your search.
                            </p>
                        ) : null}
                    </CardContent>
                </Card>
            </div>
        </>
    );
}
