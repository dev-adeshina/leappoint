import { Head, Link, router } from '@inertiajs/react';
import { useState } from 'react';
import { PageHeader } from '@/components/marketplace/page-header';
import { ProviderCard } from '@/components/marketplace/provider-card';
import { SearchFilterBar } from '@/components/marketplace/search-filter-bar';
import { Button } from '@/components/ui/button';
import type { Provider } from '@/types/marketplace';

export default function Providers({
    providers,
    query: initialQuery,
}: {
    providers: (Provider & { listingsCount: number })[];
    query: string;
}) {
    const [query, setQuery] = useState(initialQuery);

    return (
        <>
            <Head title="Providers" />
            <div className="mx-auto flex max-w-[1280px] flex-col gap-6 px-6 py-10 sm:px-8 lg:py-14">
                <PageHeader
                    title="Providers"
                    description="Approved travel and visa-service providers. A profile is only published after the provider application is reviewed."
                    actions={
                        <Button asChild>
                            <Link href="/provider-application">
                                Become a provider
                            </Link>
                        </Button>
                    }
                />
                <SearchFilterBar
                    query={query}
                    onQueryChange={setQuery}
                    onSubmit={() =>
                        router.get(
                            '/providers',
                            query.trim() ? { q: query.trim() } : {},
                            { preserveState: true, replace: true },
                        )
                    }
                    placeholder="Search providers…"
                />
                <p aria-live="polite" className="text-sm text-muted-foreground">
                    {providers.length}{' '}
                    {providers.length === 1 ? 'provider' : 'providers'} found
                </p>
                <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                    {providers.map((provider) => (
                        <ProviderCard
                            key={provider.id}
                            provider={provider}
                            listingsCount={provider.listingsCount}
                        />
                    ))}
                </div>
            </div>
        </>
    );
}
