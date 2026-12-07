import { Head, Link, router } from '@inertiajs/react';
import { ArrowRight, MapPin } from 'lucide-react';
import { useState } from 'react';
import { PageHeader } from '@/components/marketplace/page-header';
import { SearchFilterBar } from '@/components/marketplace/search-filter-bar';
import { StatusBadge } from '@/components/marketplace/status-badge';
import { Avatar, AvatarFallback } from '@/components/ui/avatar';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import type { Provider } from '@/types/marketplace';

function initials(name: string): string {
    return name
        .split(' ')
        .map((part) => part[0])
        .slice(0, 2)
        .join('')
        .toUpperCase();
}

export default function AdminProviders({
    providers,
    query: initialQuery,
}: {
    providers: (Provider & { listingsCount: number; accountStatus: string })[];
    query: string;
}) {
    const [query, setQuery] = useState(initialQuery);

    const toggleStatus = (id: string, suspended: boolean) => {
        router.patch(
            `/admin/providers/${id}/status`,
            { status: suspended ? 'approved' : 'suspended' },
            { preserveState: true },
        );
    };

    return (
        <>
            <Head title="Providers" />
            <div className="flex flex-col gap-6">
                <PageHeader
                    title="Providers"
                    description="Provider accounts across the platform. Suspending an account removes it from public discovery in the live product."
                />

                <SearchFilterBar
                    query={query}
                    onQueryChange={setQuery}
                    onSubmit={() =>
                        router.get(
                            '/admin/providers',
                            query.trim() ? { q: query.trim() } : {},
                            { preserveState: true, replace: true },
                        )
                    }
                    placeholder="Search providers…"
                />

                <div className="flex flex-col gap-3">
                    {providers.map((provider) => {
                        const suspended =
                            provider.accountStatus === 'suspended';

                        return (
                            <Card key={provider.id} className="py-0">
                                <CardContent className="flex flex-col gap-3 px-5 py-4 sm:flex-row sm:items-center">
                                    <Avatar className="size-11 shrink-0">
                                        <AvatarFallback className="bg-[#111317] font-semibold text-white">
                                            {initials(provider.name)}
                                        </AvatarFallback>
                                    </Avatar>
                                    <div className="min-w-0 flex-1">
                                        <p className="font-medium text-pretty">
                                            {provider.name}
                                        </p>
                                        <p className="flex flex-wrap items-center gap-x-3 text-sm text-muted-foreground">
                                            <span>{provider.typeLabel}</span>
                                            <span className="inline-flex items-center gap-1">
                                                <MapPin
                                                    aria-hidden="true"
                                                    className="size-3.5"
                                                />
                                                {provider.location}
                                            </span>
                                            <span>
                                                {provider.listingsCount}{' '}
                                                listings
                                            </span>
                                        </p>
                                    </div>
                                    <StatusBadge
                                        status={
                                            suspended ? 'suspended' : 'approved'
                                        }
                                        label={
                                            suspended ? 'Suspended' : 'Approved'
                                        }
                                    />
                                    <div className="flex shrink-0 items-center gap-2">
                                        <Button
                                            size="sm"
                                            variant="outline"
                                            asChild
                                        >
                                            <Link
                                                href={`/providers/${provider.id}`}
                                            >
                                                Public profile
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
                                                toggleStatus(
                                                    provider.id,
                                                    suspended,
                                                )
                                            }
                                        >
                                            {suspended
                                                ? 'Reinstate'
                                                : 'Suspend'}
                                        </Button>
                                    </div>
                                </CardContent>
                            </Card>
                        );
                    })}
                    {providers.length === 0 ? (
                        <p className="text-sm text-muted-foreground">
                            No providers match your search.
                        </p>
                    ) : null}
                </div>
            </div>
        </>
    );
}
