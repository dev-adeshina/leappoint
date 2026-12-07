import { Search } from 'lucide-react';
import type { FormEvent, ReactNode } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { cn } from '@/lib/utils';

/**
 * Search + filters row used by discovery and queue screens.
 * On this prototype the query is local state; the backend phase swaps
 * submission for Inertia visits with the same field names.
 */
export function SearchFilterBar({
    query,
    onQueryChange,
    onSubmit,
    placeholder = 'Search…',
    children,
    className,
}: {
    query: string;
    onQueryChange: (value: string) => void;
    onSubmit?: () => void;
    placeholder?: string;
    children?: ReactNode;
    className?: string;
}) {
    const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
        event.preventDefault();
        onSubmit?.();
    };

    return (
        <form
            onSubmit={handleSubmit}
            role="search"
            className={cn(
                'flex flex-col gap-3 rounded-2xl border border-border bg-card p-3 shadow-none sm:flex-row sm:items-end sm:p-4',
                className,
            )}
        >
            <div className="min-w-0 flex-1">
                <Label htmlFor="marketplace-search" className="sr-only">
                    Search
                </Label>
                <div className="relative">
                    <Search
                        aria-hidden="true"
                        className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground"
                    />
                    <Input
                        id="marketplace-search"
                        type="search"
                        value={query}
                        onChange={(event) => onQueryChange(event.target.value)}
                        placeholder={placeholder}
                        className="h-9 rounded-[10px] bg-background ps-10 font-light"
                    />
                </div>
            </div>
            {children}
            <Button type="submit" className="w-full shrink-0 sm:w-auto">
                Search
            </Button>
        </form>
    );
}
