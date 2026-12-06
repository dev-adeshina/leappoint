import { router } from '@inertiajs/react';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import { Button } from '@/components/ui/button';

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
 * a plain item array; only the metadata is paginator-aware.
 */
export function Pagination({
    meta,
    label = 'items',
}: {
    meta: PaginationMeta;
    label?: string;
}) {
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
            className="flex flex-wrap items-center justify-between gap-3 border-t pt-4"
        >
            <p className="text-sm text-muted-foreground">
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
                <span className="text-sm text-muted-foreground">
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
