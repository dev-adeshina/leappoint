import { Form, Head, Link, router } from '@inertiajs/react';
import { ArrowRight, MapPin, Plus, SearchX } from 'lucide-react';
import { useState } from 'react';
import { EmptyState } from '@/components/marketplace/empty-state';
import { PageHeader } from '@/components/marketplace/page-header';
import { SearchFilterBar } from '@/components/marketplace/search-filter-bar';
import { Avatar, AvatarFallback } from '@/components/ui/avatar';
import { Button } from '@/components/ui/button';
import {
    Card,
    CardContent,
    CardDescription,
    CardHeader,
    CardTitle,
} from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Spinner } from '@/components/ui/spinner';
import type { ProviderClient } from '@/types/marketplace';

const inputClasses = 'h-11 rounded-lg bg-white';
const selectClasses =
    'border-input focus-visible:ring-ring h-11 w-full rounded-lg border bg-white px-3 text-sm shadow-sm outline-none focus-visible:ring-[3px]';

function initials(name: string): string {
    return name
        .split(' ')
        .map((part) => part[0])
        .slice(0, 2)
        .join('')
        .toUpperCase();
}

export default function ProviderClients({
    clients,
    query: initialQuery,
    providerAccounts,
}: {
    clients: ProviderClient[];
    query: string;
    providerAccounts: { id: string; name: string }[];
}) {
    const [query, setQuery] = useState(initialQuery);
    const [showCreateForm, setShowCreateForm] = useState(false);

    return (
        <>
            <Head title="Clients" />
            <div className="flex flex-col gap-6">
                <PageHeader
                    title="Clients"
                    description="Your client records. Assisted travel bookings are attached to a client so nothing is ever booked for the wrong person."
                    actions={
                        <Button
                            type="button"
                            variant="outline"
                            onClick={() => setShowCreateForm((value) => !value)}
                            aria-expanded={showCreateForm}
                        >
                            <Plus aria-hidden="true" />
                            New client
                        </Button>
                    }
                />

                {showCreateForm ? (
                    <Card className="py-0">
                        <CardHeader className="px-5 pt-5 pb-2">
                            <CardTitle className="text-base">
                                Add a client
                            </CardTitle>
                            <CardDescription>
                                If the email belongs to a Leappoint customer,
                                the record links to their account automatically.
                            </CardDescription>
                        </CardHeader>
                        <CardContent className="px-5 pb-6">
                            <Form
                                action="/provider/clients"
                                method="post"
                                disableWhileProcessing
                                resetOnSuccess
                                onSuccess={() => setShowCreateForm(false)}
                                className="flex flex-col gap-4"
                            >
                                {({ processing, errors }) => (
                                    <>
                                        <div className="grid gap-4 sm:grid-cols-2">
                                            <div className="grid gap-2">
                                                <Label htmlFor="client-account">
                                                    Provider account
                                                </Label>
                                                <select
                                                    id="client-account"
                                                    name="providerAccountId"
                                                    required
                                                    className={selectClasses}
                                                    defaultValue={
                                                        providerAccounts[0]?.id
                                                    }
                                                >
                                                    {providerAccounts.map(
                                                        (account) => (
                                                            <option
                                                                key={account.id}
                                                                value={
                                                                    account.id
                                                                }
                                                            >
                                                                {account.name}
                                                            </option>
                                                        ),
                                                    )}
                                                </select>
                                            </div>
                                            <div className="grid gap-2">
                                                <Label htmlFor="client-name">
                                                    Full name
                                                </Label>
                                                <Input
                                                    id="client-name"
                                                    name="name"
                                                    required
                                                    placeholder="Client name"
                                                    className={inputClasses}
                                                    aria-invalid={Boolean(
                                                        errors.name,
                                                    )}
                                                />
                                                {errors.name ? (
                                                    <p
                                                        role="alert"
                                                        className="text-sm text-red-600 dark:text-red-400"
                                                    >
                                                        {errors.name}
                                                    </p>
                                                ) : null}
                                            </div>
                                        </div>
                                        <div className="grid gap-4 sm:grid-cols-3">
                                            <div className="grid gap-2">
                                                <Label htmlFor="client-email">
                                                    Email
                                                </Label>
                                                <Input
                                                    id="client-email"
                                                    name="email"
                                                    type="email"
                                                    required
                                                    placeholder="client@example.com"
                                                    className={inputClasses}
                                                    aria-invalid={Boolean(
                                                        errors.email,
                                                    )}
                                                />
                                                {errors.email ? (
                                                    <p
                                                        role="alert"
                                                        className="text-sm text-red-600 dark:text-red-400"
                                                    >
                                                        {errors.email}
                                                    </p>
                                                ) : null}
                                            </div>
                                            <div className="grid gap-2">
                                                <Label htmlFor="client-phone">
                                                    Phone (optional)
                                                </Label>
                                                <Input
                                                    id="client-phone"
                                                    name="phone"
                                                    className={inputClasses}
                                                />
                                            </div>
                                            <div className="grid gap-2">
                                                <Label htmlFor="client-location">
                                                    Location (optional)
                                                </Label>
                                                <Input
                                                    id="client-location"
                                                    name="location"
                                                    placeholder="City, country"
                                                    className={inputClasses}
                                                />
                                            </div>
                                        </div>
                                        <div className="grid gap-2">
                                            <Label htmlFor="client-notes">
                                                Notes (optional)
                                            </Label>
                                            <textarea
                                                id="client-notes"
                                                name="notes"
                                                rows={2}
                                                className="w-full rounded-lg border border-input bg-white px-3 py-2 text-sm shadow-sm outline-none placeholder:text-muted-foreground focus-visible:ring-[3px] focus-visible:ring-ring"
                                            />
                                        </div>
                                        <Button
                                            type="submit"
                                            disabled={processing}
                                            className="w-fit bg-bauhaus-blue text-white shadow-[3px_3px_0_0_var(--ink)] hover:bg-[#173FA8]"
                                        >
                                            {processing && <Spinner />}
                                            Add client
                                        </Button>
                                    </>
                                )}
                            </Form>
                        </CardContent>
                    </Card>
                ) : null}

                <SearchFilterBar
                    query={query}
                    onQueryChange={setQuery}
                    onSubmit={() =>
                        router.get(
                            '/provider/clients',
                            query.trim() ? { q: query.trim() } : {},
                            { preserveState: true, replace: true },
                        )
                    }
                    placeholder="Search clients by name, email or location…"
                />

                <div className="flex flex-col gap-3">
                    {clients.length > 0 ? (
                        clients.map((client) => (
                            <Card
                                key={client.id}
                                className="py-0 transition-all hover:border-[#111317]/50 hover:shadow-[6px_6px_0_0_var(--ink)]"
                            >
                                <CardContent className="flex flex-col gap-3 px-5 py-4 sm:flex-row sm:items-center">
                                    <Avatar className="size-11 shrink-0">
                                        <AvatarFallback className="bg-[#111317] font-semibold text-white">
                                            {initials(client.name)}
                                        </AvatarFallback>
                                    </Avatar>
                                    <div className="min-w-0 flex-1">
                                        <p className="font-medium">
                                            {client.name}
                                        </p>
                                        <p className="flex flex-wrap items-center gap-x-3 text-sm text-muted-foreground">
                                            <span>{client.email}</span>
                                            {client.location ? (
                                                <span className="inline-flex items-center gap-1">
                                                    <MapPin
                                                        aria-hidden="true"
                                                        className="size-3.5"
                                                    />
                                                    {client.location}
                                                </span>
                                            ) : null}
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
                            title="No client records match"
                            description="Try a different search, or add your first client above."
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
