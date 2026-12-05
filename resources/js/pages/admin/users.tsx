import { Head } from '@inertiajs/react';
import { useMemo, useState } from 'react';
import { PageHeader } from '@/components/marketplace/page-header';
import { SearchFilterBar } from '@/components/marketplace/search-filter-bar';
import { StatusBadge } from '@/components/marketplace/status-badge';
import { Avatar, AvatarFallback } from '@/components/ui/avatar';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { cn } from '@/lib/utils';
import { mockAdminUsers } from '@/data/mock';
import type { AdminUserRole } from '@/types/marketplace';

type Filter = 'all' | AdminUserRole;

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

export default function AdminUsers() {
    const [query, setQuery] = useState('');
    const [filter, setFilter] = useState<Filter>('all');
    const [users, setUsers] = useState(mockAdminUsers);

    const results = useMemo(() => {
        const term = query.trim().toLowerCase();

        return users.filter((user) => {
            const matchesTerm =
                !term ||
                [user.name, user.email, user.roleLabel]
                    .join(' ')
                    .toLowerCase()
                    .includes(term);
            const matchesFilter = filter === 'all' || user.role === filter;

            return matchesTerm && matchesFilter;
        });
    }, [users, query, filter]);

    const toggleSuspended = (id: string) => {
        setUsers((current) =>
            current.map((user) =>
                user.id === id
                    ? {
                          ...user,
                          status:
                              user.status === 'suspended'
                                  ? 'active'
                                  : 'suspended',
                      }
                    : user,
            ),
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
                            onClick={() => setFilter(item.id)}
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
                    {results.map((user) => (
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
                                        onClick={() => toggleSuspended(user.id)}
                                    >
                                        {user.status === 'suspended'
                                            ? 'Reactivate'
                                            : 'Suspend'}
                                    </Button>
                                ) : null}
                            </CardContent>
                        </Card>
                    ))}
                    {results.length === 0 ? (
                        <p className="text-sm text-muted-foreground">
                            No users match this view.
                        </p>
                    ) : null}
                </div>
                <p className="text-xs text-pretty text-muted-foreground">
                    Prototype: suspend/reactivate is local state only and does
                    not affect real sign-in.
                </p>
            </div>
        </>
    );
}
