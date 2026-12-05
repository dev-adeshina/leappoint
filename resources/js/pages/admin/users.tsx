import { Head, router } from '@inertiajs/react';
import { useState } from 'react';
import { PageHeader } from '@/components/marketplace/page-header';
import { SearchFilterBar } from '@/components/marketplace/search-filter-bar';
import { StatusBadge } from '@/components/marketplace/status-badge';
import { Avatar, AvatarFallback } from '@/components/ui/avatar';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { cn } from '@/lib/utils';
import type { AdminUser } from '@/types/marketplace';

type Filter = 'all' | AdminUser['role'];

const filters: { id: Filter; label: string }[] = [
    { id: 'all', label: 'All users' },
    { id: 'customer', label: 'Customers' },
    { id: 'provider_owner', label: 'Provider owners' },
    { id: 'provider_team', label: 'Provider team' },
    { id: 'admin', label: 'Admins' },
];

function initials(name: string): string {
    return name
        .split(' ')
        .map((part) => part[0])
        .slice(0, 2)
        .join('')
        .toUpperCase();
}

export default function AdminUsers({
    users,
    filters: initialFilters,
}: {
    users: AdminUser[];
    filters: { q: string; role: string };
}) {
    const [query, setQuery] = useState(initialFilters.q);
    const [filter, setFilter] = useState<Filter>(
        (filters.some((item) => item.id === initialFilters.role)
            ? initialFilters.role
            : 'all') as Filter,
    );

    const visit = (nextQuery: string, nextFilter: Filter) => {
        const params: Record<string, string> = {};

        if (nextQuery.trim()) {
            params.q = nextQuery.trim();
        }

        if (nextFilter !== 'all') {
            params.role = nextFilter;
        }

        router.get('/admin/users', params, {
            preserveState: true,
            replace: true,
        });
    };

    const toggleSuspended = (user: AdminUser) => {
        router.patch(
            `/admin/users/${user.id}/status`,
            { status: user.status === 'suspended' ? 'active' : 'suspended' },
            { preserveState: true },
        );
    };

    return (
        <>
            <Head title="Users" />
            <div className="flex flex-col gap-6">
                <PageHeader
                    title="Users"
                    description="Customer, provider and administrator accounts. Admins are provisioned by the platform owner and never self-register."
                />

                <SearchFilterBar
                    query={query}
                    onQueryChange={setQuery}
                    onSubmit={() => visit(query, filter)}
                    placeholder="Search by name, email or role…"
                />

                <div
                    role="group"
                    aria-label="Filter users"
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
                    {users.map((user) => (
                        <Card key={user.id} className="py-0">
                            <CardContent className="flex flex-col gap-3 px-5 py-4 sm:flex-row sm:items-center">
                                <Avatar className="size-10 shrink-0">
                                    <AvatarFallback className="bg-[#1C1B17] font-semibold text-white">
                                        {initials(user.name)}
                                    </AvatarFallback>
                                </Avatar>
                                <div className="min-w-0 flex-1">
                                    <p className="font-medium text-pretty">
                                        {user.name}
                                    </p>
                                    <p className="text-sm text-muted-foreground">
                                        {user.email} · Joined{' '}
                                        {user.joinedAtLabel}
                                    </p>
                                </div>
                                <span className="text-sm text-muted-foreground">
                                    {user.roleLabel}
                                </span>
                                <StatusBadge status={user.status} />
                                {user.role !== 'admin' &&
                                user.status !== 'invited' ? (
                                    <Button
                                        size="sm"
                                        variant={
                                            user.status === 'suspended'
                                                ? 'outline'
                                                : 'destructive'
                                        }
                                        onClick={() => toggleSuspended(user)}
                                    >
                                        {user.status === 'suspended'
                                            ? 'Reactivate'
                                            : 'Suspend'}
                                    </Button>
                                ) : null}
                            </CardContent>
                        </Card>
                    ))}
                    {users.length === 0 ? (
                        <p className="text-sm text-muted-foreground">
                            No users match this view.
                        </p>
                    ) : null}
                </div>
            </div>
        </>
    );
}
