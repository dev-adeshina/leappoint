import { Head, Link, router } from '@inertiajs/react';
import { ArrowRight } from 'lucide-react';
import { useState } from 'react';
import { PageHeader } from '@/components/marketplace/page-header';
import { SearchFilterBar } from '@/components/marketplace/search-filter-bar';
import { StatusBadge } from '@/components/marketplace/status-badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { formatMoney } from '@/types/marketplace';
import type { ServiceListing } from '@/types/marketplace';

export default function AdminListings({
    listings,
    query: initialQuery,
}: {
    listings: (ServiceListing & { status: string })[];
    query: string;
}) {
    const [query, setQuery] = useState(initialQuery);

    const toggleStatus = (listing: ServiceListing & { status: string }) => {
        router.patch(
            `/admin/listings/${listing.id}/status`,
            {
                status:
                    listing.status === 'suspended' ? 'published' : 'suspended',
            },
            { preserveState: true },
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
                    onSubmit={() =>
                        router.get(
                            '/admin/listings',
                            query.trim() ? { q: query.trim() } : {},
                            { preserveState: true, replace: true },
                        )
                    }
                    placeholder="Search listings or providers…"
                />

                <div className="flex flex-col gap-3">
                    {listings.map((listing) => {
                        const suspended = listing.status === 'suspended';

                        return (
                            <Card key={listing.id} className="py-0">
                                <CardContent className="flex flex-col gap-3 px-5 py-4 sm:flex-row sm:items-center">
                                    <div className="min-w-0 flex-1">
                                        <p className="font-medium text-pretty">
                                            {listing.name}
                                        </p>
                                        <p className="text-sm text-pretty text-muted-foreground">
                                            {listing.providerName} ·{' '}
                                            {listing.category} ·{' '}
                                            {listing.destinations.join(', ')}
                                        </p>
                                    </div>
                                    <span className="font-medium">
                                        {listing.price !== null
                                            ? formatMoney(
                                                  listing.price,
                                                  listing.currency,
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
                                                href={`/services/${listing.id}`}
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
                                                toggleStatus(listing)
                                            }
                                        >
                                            {suspended ? 'Publish' : 'Suspend'}
                                        </Button>
                                    </div>
                                </CardContent>
                            </Card>
                        );
                    })}
                    {listings.length === 0 ? (
                        <p className="text-sm text-muted-foreground">
                            No listings match your search.
                        </p>
                    ) : null}
                </div>
            </div>
        </>
    );
}
