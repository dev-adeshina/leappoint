import { Head, useForm } from '@inertiajs/react';
import { Star } from 'lucide-react';
import type { FormEvent } from 'react';
import { PageHeader } from '@/components/marketplace/page-header';
import { ReviewCard, ReviewStars } from '@/components/marketplace/review-card';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import type { Review, ReviewSummary } from '@/types/marketplace';

function ResponseForm({ review }: { review: Review }) {
    const { data, setData, post, processing, errors, reset } = useForm({
        response: '',
    });

    const submit = (event: FormEvent) => {
        event.preventDefault();
        post(`/provider/reviews/${review.id}/respond`, {
            preserveScroll: true,
            onSuccess: () => reset(),
        });
    };

    return (
        <form onSubmit={submit} className="mt-2 flex flex-col gap-2 border-t pt-3">
            <label
                htmlFor={`response-${review.id}`}
                className="text-sm font-medium"
            >
                Respond publicly to this review
            </label>
            <textarea
                id={`response-${review.id}`}
                value={data.response}
                onChange={(event) => setData('response', event.target.value)}
                maxLength={2000}
                className="border-input placeholder:text-muted-foreground focus-visible:ring-ring min-h-20 w-full rounded-lg border bg-white px-3 py-2 text-sm shadow-sm outline-none focus-visible:ring-[3px] dark:bg-background"
                placeholder="Acknowledge the feedback and explain what you will do next."
            />
            {errors.response ? (
                <p className="text-sm text-destructive">{errors.response}</p>
            ) : null}
            <div>
                <Button type="submit" size="sm" disabled={processing}>
                    Post response
                </Button>
            </div>
        </form>
    );
}

export default function ProviderReviews({
    reviews,
    summary,
}: {
    reviews: Review[];
    summary: ReviewSummary;
}) {
    return (
        <>
            <Head title="Reviews" />
            <div className="flex flex-col gap-6">
                <PageHeader
                    title="Reviews"
                    description="Reviews from customers with a completed order or consultation. You can respond once to each review."
                />

                {summary.average !== null ? (
                    <Card className="py-0">
                        <CardContent className="flex items-center gap-4 px-5 py-4">
                            <p className="text-3xl font-semibold">
                                {summary.average.toFixed(1)}
                            </p>
                            <div className="flex flex-col gap-1">
                                <ReviewStars
                                    rating={Math.round(summary.average)}
                                />
                                <p className="text-sm text-muted-foreground">
                                    {summary.count}{' '}
                                    {summary.count === 1 ? 'published review' : 'published reviews'}
                                </p>
                            </div>
                        </CardContent>
                    </Card>
                ) : null}

                {reviews.length > 0 ? (
                    <div className="flex flex-col gap-4">
                        {reviews.map((review) => (
                            <Card key={review.id} className="py-0">
                                <CardContent className="px-5 py-4">
                                    <div className="flex flex-wrap items-center justify-between gap-2">
                                        <p className="text-sm font-medium">
                                            {review.providerName}
                                        </p>
                                        <div className="flex items-center gap-2 text-xs text-muted-foreground">
                                            {review.status !== 'published' ? (
                                                <span className="inline-flex items-center gap-1 rounded-full border px-2 py-0.5">
                                                    <Star
                                                        aria-hidden="true"
                                                        className="size-3"
                                                    />
                                                    {review.status.replace(
                                                        '_',
                                                        ' ',
                                                    )}
                                                </span>
                                            ) : null}
                                        </div>
                                    </div>
                                    <ReviewCard review={review} supportBase="/provider" />
                                    {review.providerResponse ? null : (
                                        <ResponseForm review={review} />
                                    )}
                                </CardContent>
                            </Card>
                        ))}
                    </div>
                ) : (
                    <p className="text-sm text-muted-foreground">
                        No reviews yet. Customers can review a completed order
                        or consultation.
                    </p>
                )}
            </div>
        </>
    );
}
