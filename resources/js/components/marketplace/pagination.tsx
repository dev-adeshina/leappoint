import { router, usePage } from '@inertiajs/react';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { cn } from '@/lib/utils';

export interface PaginationMeta {
    currentPage: number;
    lastPage: number;
    perPage: number;
    total: number;
    from: number | null;
    to: number | null;
    previousPageUrl: string | null;
    nextPageUrl: string | null;
}

/**
 * Server-side pagination controls for list pages. The page still receives
 * a plain item array; only the metadata is paginator-aware. Inside the
 * workspaces it renders as a white bar on the grey canvas; on public
 * pages it keeps the plain hairline treatment.
 */
export function Pagination({
    meta,
    label = 'items',
}: {
    meta: PaginationMeta;
    label?: string;
}) {
    const { component } = usePage();
    const inWorkspace =
        typeof component === 'string' &&
        (component.startsWith('customer/') ||
            component.startsWith('provider/') ||
            component.startsWith('admin/') ||
            component.startsWith('public/'));

    if (meta.lastPage <= 1) {
        return null;
    }

    const visit = (url: string | null) => {
        if (url) {
            router.get(url, {}, { preserveState: true, preserveScroll: true });
        }
    };

    return (
        <nav
            aria-label="Pagination"
            className={cn(
                'flex flex-wrap items-center justify-between gap-3',
                inWorkspace
                    ? 'mt-8 rounded-2xl border border-border bg-card px-5 py-4'
                    : 'border-t pt-4',
            )}
        >
            <p className="font-body text-sm font-light text-muted-foreground tabular-nums">
                Showing {meta.from ?? 0}–{meta.to ?? 0} of {meta.total}{' '}
                {label}
            </p>
            <div className="flex items-center gap-2">
                <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    disabled={!meta.previousPageUrl}
                    onClick={() => visit(meta.previousPageUrl)}
                >
                    <ChevronLeft aria-hidden="true" />
                    Previous
                </Button>
                <span className="px-1 font-display text-sm font-medium text-muted-foreground tabular-nums">
                    Page {meta.currentPage} of {meta.lastPage}
                </span>
                <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    disabled={!meta.nextPageUrl}
                    onClick={() => visit(meta.nextPageUrl)}
                >
                    Next
                    <ChevronRight aria-hidden="true" />
                </Button>
            </div>
        </nav>
    );
}
