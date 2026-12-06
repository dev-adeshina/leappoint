import { Link } from '@inertiajs/react';
import { BadgeCheck, Flag, Star } from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import { cn } from '@/lib/utils';
import type { Review } from '@/types/marketplace';

export function ReviewStars({
    rating,
    className,
}: {
    rating: number;
    className?: string;
}) {
    return (
        <span
            className={cn('flex items-center gap-0.5', className)}
            aria-label={`${rating} out of 5`}
        >
            {[1, 2, 3, 4, 5].map((value) => (
                <Star
                    key={value}
                    aria-hidden="true"
                    className={cn(
                        'size-3.5',
                        value <= rating
                            ? 'fill-amber-400 text-amber-400'
                            : 'fill-transparent text-muted-foreground/40',
                    )}
                />
            ))}
        </span>
    );
}

/**
 * A single published review with the provider's optional response.
 * The report link opens a support case pre-tied to this review.
 */
export function ReviewCard({
    review,
    supportBase = '/customer',
}: {
    review: Review;
    supportBase?: string;
}) {
    return (
        <article className="flex flex-col gap-2 border-b py-4 last:border-0">
            <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                    <p className="font-medium">{review.authorName}</p>
                    {review.isVerified ? (
                        <Badge
                            variant="secondary"
                            className="gap-1 text-[11px]"
                        >
                            <BadgeCheck
                                aria-hidden="true"
                                className="size-3.5"
                            />
                            Verified transaction
                        </Badge>
                    ) : null}
                </div>
                <ReviewStars rating={review.rating} />
            </div>

            <p className="text-xs text-muted-foreground">
                {review.reviewableLabel} · {review.createdAtLabel}
            </p>

            {review.content ? (
                <p className="text-sm text-pretty">{review.content}</p>
            ) : null}

            {review.providerResponse ? (
                <div className="mt-1 rounded-lg border bg-muted/50 px-3 py-2">
                    <p className="text-xs font-medium">
                        Response from {review.providerName}
                        {review.respondedAtLabel
                            ? ` · ${review.respondedAtLabel}`
                            : ''}
                    </p>
                    <p className="text-sm text-pretty">
                        {review.providerResponse}
                    </p>
                </div>
            ) : null}

            <Link
                href={`${supportBase}/support?relatedReview=${review.id}`}
                className="inline-flex w-fit items-center gap-1 text-xs text-muted-foreground hover:text-foreground"
            >
                <Flag aria-hidden="true" className="size-3" />
                Report this review
            </Link>
        </article>
    );
}
