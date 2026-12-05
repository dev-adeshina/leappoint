import { Head, Link } from '@inertiajs/react';
import { ArrowRight, MapPin, SearchX } from 'lucide-react';
import { useMemo, useState } from 'react';
import { EmptyState } from '@/components/marketplace/empty-state';
import { PageHeader } from '@/components/marketplace/page-header';
import { SearchFilterBar } from '@/components/marketplace/search-filter-bar';
import { Avatar, AvatarFallback } from '@/components/ui/avatar';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { mockClients } from '@/data/mock';

function initials(name: string): string {
    return name
        .split(' ')
        .map((part) => part[0])
        .slice(0, 2)
        .join('')
        .toUpperCase();
}

export default function ProviderClients() {
    const [query, setQuery] = useState('');

    const results = useMemo(() => {
        const term = query.trim().toLowerCase();

        return mockClients.filter(
            (client) =>
                !term ||
                [client.name, client.email, client.location]
                    .join(' ')
                    .toLowerCase()
                    .includes(term),
        );
    }, [query]);

    return (
        <>
            <Head title="Clients" />
            <div className="flex flex-col gap-6">
                <PageHeader
                    title="Clients"
                    description="Your client records. Assisted travel bookings are attached to a client so nothing is ever booked for the wrong person."
                />

                <SearchFilterBar
                    query={query}
                    onQueryChange={setQuery}
                    placeholder="Search clients by name, email or location…"
                />

                <div className="flex flex-col gap-3">
                    {results.length > 0 ? (
                        results.map((client) => (
                            <Card
                                key={client.id}
                                className="py-0 transition-all hover:border-[#1C1B17]/50 hover:shadow-[6px_6px_0_0_var(--ink)]"
                            >
                                <CardContent className="flex flex-col gap-3 px-5 py-4 sm:flex-row sm:items-center">
                                    <Avatar className="size-11 shrink-0">
                                        <AvatarFallback className="bg-[#1C1B17] font-semibold text-white">
                                            {initials(client.name)}
                                        </AvatarFallback>
                                    </Avatar>
                                    <div className="min-w-0 flex-1">
                                        <p className="font-medium">
                                            {client.name}
                                        </p>
                                        <p className="flex flex-wrap items-center gap-x-3 text-sm text-muted-foreground">
                                            <span>{client.email}</span>
                                            <span className="inline-flex items-center gap-1">
                                                <MapPin
                                                    aria-hidden="true"
                                                    className="size-3.5"
                                                />
                                                {client.location}
                                            </span>
                                        </p>
                                        <p className="text-xs text-muted-foreground">
                                            {client.ordersCount}{' '}
                                            {client.ordersCount === 1
                                                ? 'order'
                                                : 'orders'}{' '}
                                            · {client.bookingsCount}{' '}
                                            {client.bookingsCount === 1
                                                ? 'booking'
                                                : 'bookings'}
                                        </p>
                                    </div>
                                    <Button size="sm" variant="outline" asChild>
                                        <Link
                                            href={`/provider/clients/${client.id}`}
                                        >
                                            Open client
                                            <ArrowRight aria-hidden="true" />
                                        </Link>
                                    </Button>
                                </CardContent>
                            </Card>
                        ))
                    ) : (
                        <EmptyState
                            icon={SearchX}
                            title="No client records match your search"
                            description="Try a different name, email or location."
                            action={
                                <Button
                                    variant="outline"
                                    onClick={() => setQuery('')}
                                >
                                    Clear search
                                </Button>
                            }
                        />
                    )}
                </div>
            </div>
        </>
    );
}
