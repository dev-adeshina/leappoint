import { Head, router } from '@inertiajs/react';
import { Star } from 'lucide-react';
import { useState } from 'react';
import { PageHeader } from '@/components/marketplace/page-header';
import { ReviewStars } from '@/components/marketplace/review-card';
import { SearchFilterBar } from '@/components/marketplace/search-filter-bar';
import { StatusBadge } from '@/components/marketplace/status-badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { cn } from '@/lib/utils';
import type { Review } from '@/types/marketplace';

const statuses = [
    { value: 'pending', label: 'Pending' },
    { value: 'published', label: 'Published' },
    { value: 'rejected', label: 'Rejected' },
    { value: '', label: 'All' },
];

export default function AdminReviews({
    reviews,
    filters,
    counts,
}: {
    reviews: Review[];
    filters: { q: string; status: string };
    counts: { pending: number; published: number; rejected: number };
}) {
    const [query, setQuery] = useState(filters.q);

    const visit = (status: string) => {
        const params: Record<string, string> = {};

        if (status) {
            params.status = status;
        }

        if (query.trim()) {
            params.q = query.trim();
        }

        router.get('/admin/reviews', params, {
            preserveState: true,
            replace: true,
        });
    };

    const moderate = (review: Review, status: 'published' | 'rejected') => {
        router.patch(
            `/admin/reviews/${review.id}/status`,
            { status },
            { preserveScroll: true },
        );
    };

    return (
        <>
            <Head title="Reviews" />
            <div className="flex flex-col gap-6">
                <PageHeader
                    title="Reviews & moderation"
                    description="Check customer reviews before they appear publicly. Only completed transactions can be reviewed."
                />

                <SearchFilterBar
                    query={query}
                    onQueryChange={setQuery}
                    onSubmit={() => visit(filters.status)}
                    placeholder="Search by customer, provider or content…"
                />

                <div className="flex flex-wrap gap-2">
                    {statuses.map((status) => (
                        <Button
                            key={status.value || 'all'}
                            type="button"
                            variant={
                                filters.status === status.value
                                    ? 'default'
                                    : 'outline'
                            }
                            size="sm"
                            onClick={() => visit(status.value)}
                            className={cn('capitalize')}
                        >
                            {status.label}
                            {status.value === 'pending'
                                ? ` (${counts.pending})`
                                : null}
                            {status.value === 'published'
                                ? ` (${counts.published})`
                                : null}
                            {status.value === 'rejected'
                                ? ` (${counts.rejected})`
                                : null}
                        </Button>
                    ))}
                </div>

                <p aria-live="polite" className="text-sm text-muted-foreground">
                    {reviews.length}{' '}
                    {reviews.length === 1 ? 'review' : 'reviews'} found
                </p>

                <div className="flex flex-col gap-4">
                    {reviews.map((review) => (
                        <Card key={review.id} className="py-0">
                            <CardContent className="flex flex-col gap-3 px-5 py-4">
                                <div className="flex flex-wrap items-start justify-between gap-2">
                                    <div>
                                        <p className="font-medium">
                                            {review.authorName} →{' '}
                                            {review.providerName}
                                        </p>
                                        <p className="text-sm text-muted-foreground">
                                            {review.reviewableLabel} ·{' '}
                                            {review.createdAtLabel}
                                        </p>
                                    </div>
                                    <div className="flex items-center gap-2">
                                        <ReviewStars rating={review.rating} />
                                        <StatusBadge status={review.status} />
                                    </div>
                                </div>

                                {review.content ? (
                                    <p className="text-sm text-pretty">
                                        {review.content}
                                    </p>
                                ) : (
                                    <p className="text-sm italic text-muted-foreground">
                                        No written comment.
                                    </p>
                                )}

                                {review.providerResponse ? (
                                    <div className="rounded-lg border bg-muted/50 px-3 py-2">
                                        <p className="text-xs font-medium">
                                            Provider response
                                            {review.respondedAtLabel
                                                ? ` · ${review.respondedAtLabel}`
                                                : ''}
                                        </p>
                                        <p className="text-sm text-pretty">
                                            {review.providerResponse}
                                        </p>
                                    </div>
                                ) : null}

                                <div className="flex flex-wrap items-center gap-2 border-t pt-3">
                                    <span className="flex items-center gap-1 text-xs text-muted-foreground">
                                        <Star
                                            aria-hidden="true"
                                            className="size-3.5 fill-amber-400 text-amber-400"
                                        />
                                        {review.rating} / 5
                                    </span>
                                    {review.status !== 'published' ? (
                                        <Button
                                            size="sm"
                                            onClick={() =>
                                                moderate(review, 'published')
                                            }
                                        >
                                            Publish
                                        </Button>
                                    ) : null}
                                    {review.status !== 'rejected' ? (
                                        <Button
                                            size="sm"
                                            variant="outline"
                                            className="text-destructive"
                                            onClick={() =>
                                                moderate(review, 'rejected')
                                            }
                                        >
                                            Reject
                                        </Button>
                                    ) : null}
                                </div>
                            </CardContent>
                        </Card>
                    ))}

                    {reviews.length === 0 ? (
                        <Card className="py-0">
                            <CardContent className="px-5 py-8 text-center text-sm text-muted-foreground">
                                No reviews match this filter.
                            </CardContent>
                        </Card>
                    ) : null}
                </div>
            </div>
        </>
    );
}
