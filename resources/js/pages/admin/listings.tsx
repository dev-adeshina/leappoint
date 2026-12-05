import { Head, Link } from '@inertiajs/react';
import { ArrowRight } from 'lucide-react';
import { useMemo, useState } from 'react';
import { PageHeader } from '@/components/marketplace/page-header';
import { SearchFilterBar } from '@/components/marketplace/search-filter-bar';
import { StatusBadge } from '@/components/marketplace/status-badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { mockServices } from '@/data/mock';
import { formatMoney } from '@/types/marketplace';

export default function AdminListings() {
    const [query, setQuery] = useState('');
    const [suspendedIds, setSuspendedIds] = useState<string[]>([]);

    const results = useMemo(() => {
        const term = query.trim().toLowerCase();

        return mockServices.filter(
            (service) =>
                !term ||
                [service.name, service.providerName, service.category]
                    .join(' ')
                    .toLowerCase()
                    .includes(term),
        );
    }, [query]);

    const toggleSuspended = (id: string) => {
        setSuspendedIds((current) =>
            current.includes(id)
                ? current.filter((item) => item !== id)
                : [...current, id],
        );
    };

    return (
        <>
            <Head title="Service listings" />
            <div className="flex flex-col gap-6">
                <PageHeader
                    title="Service listings"
                    description="Published listings across all providers. Sponsored results, if introduced later, must be labelled."
                />

                <SearchFilterBar
                    query={query}
                    onQueryChange={setQuery}
                    placeholder="Search listings or providers…"
                />

                <div className="flex flex-col gap-3">
                    {results.map((service) => {
                        const suspended = suspendedIds.includes(service.id);

                        return (
                            <Card key={service.id} className="py-0">
                                <CardContent className="flex flex-col gap-3 px-5 py-4 sm:flex-row sm:items-center">
                                    <div className="min-w-0 flex-1">
                                        <p className="font-medium text-pretty">
                                            {service.name}
                                        </p>
                                        <p className="text-sm text-pretty text-muted-foreground">
                                            {service.providerName} ·{' '}
                                            {service.category} ·{' '}
                                            {service.destinations.join(', ')}
                                        </p>
                                    </div>
                                    <span className="font-medium">
                                        {service.price !== null
                                            ? formatMoney(
                                                  service.price,
                                                  service.currency,
                                              )
                                            : 'Request a quote'}
                                    </span>
                                    <StatusBadge
                                        status={
                                            suspended ? 'suspended' : 'approved'
                                        }
                                        label={
                                            suspended
                                                ? 'Suspended'
                                                : 'Published'
                                        }
                                    />
                                    <div className="flex shrink-0 items-center gap-2">
                                        <Button
                                            size="sm"
                                            variant="outline"
                                            asChild
                                        >
                                            <Link
                                                href={`/services/${service.id}`}
                                            >
                                                View public
                                                <ArrowRight aria-hidden="true" />
                                            </Link>
                                        </Button>
                                        <Button
                                            size="sm"
                                            variant={
                                                suspended
                                                    ? 'outline'
                                                    : 'destructive'
                                            }
                                            onClick={() =>
                                                toggleSuspended(service.id)
                                            }
                                        >
                                            {suspended ? 'Publish' : 'Suspend'}
                                        </Button>
                                    </div>
                                </CardContent>
                            </Card>
                        );
                    })}
                    {results.length === 0 ? (
                        <p className="text-sm text-muted-foreground">
                            No listings match your search.
                        </p>
                    ) : null}
                </div>
            </div>
        </>
    );
}
