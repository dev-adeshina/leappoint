import { useForm } from '@inertiajs/react';
import { Star } from 'lucide-react';
import type { FormEvent } from 'react';
import { Button } from '@/components/ui/button';
import { cn } from '@/lib/utils';

/**
 * Post-completion review form. Only shown to the customer who owns the
 * completed order or appointment.
 */
export function ReviewForm({
    reviewableType,
    reviewableId,
    title = 'How was your experience?',
}: {
    reviewableType: 'order' | 'appointment';
    reviewableId: string;
    title?: string;
}) {
    const { data, setData, post, processing, errors, reset } = useForm({
        reviewableType,
        reviewableId,
        rating: 5,
        content: '',
    });

    const formErrors = errors as Record<string, string | undefined>;

    const submit = (event: FormEvent) => {
        event.preventDefault();
        post('/customer/reviews', {
            preserveScroll: true,
            onSuccess: () => reset('content'),
        });
    };

    return (
        <form onSubmit={submit} className="flex flex-col gap-3">
            <div>
                <p className="font-medium">{title}</p>
                <p className="text-sm text-muted-foreground">
                    Reviews can only be left after a completed transaction.
                    They are checked by the platform before appearing publicly.
                </p>
            </div>

            <div className="flex items-center gap-1" role="radiogroup" aria-label="Rating">
                {[1, 2, 3, 4, 5].map((value) => (
                    <button
                        key={value}
                        type="button"
                        role="radio"
                        aria-checked={data.rating === value}
                        aria-label={`${value} out of 5`}
                        onClick={() => setData('rating', value)}
                        className="rounded-md p-1 text-amber-500 transition hover:bg-amber-50 dark:hover:bg-amber-950"
                    >
                        <Star
                            aria-hidden="true"
                            className={cn(
                                'size-6',
                                value <= data.rating
                                    ? 'fill-current'
                                    : 'fill-transparent',
                            )}
                        />
                    </button>
                ))}
                <span className="ms-2 text-sm text-muted-foreground">
                    {data.rating} / 5
                </span>
            </div>

            <label htmlFor="review-content" className="sr-only">
                Your review
            </label>
            <textarea
                id="review-content"
                value={data.content}
                onChange={(event) => setData('content', event.target.value)}
                maxLength={2000}
                placeholder="Share what went well and what could be better (optional)."
                className="border-input placeholder:text-muted-foreground focus-visible:ring-ring min-h-24 w-full rounded-lg border bg-white px-3 py-2 text-sm shadow-sm outline-none focus-visible:ring-[3px] dark:bg-background"
            />

            {errors.rating ? (
                <p className="text-sm text-destructive">{errors.rating}</p>
            ) : null}
            {errors.content ? (
                <p className="text-sm text-destructive">{errors.content}</p>
            ) : null}
            {formErrors.review ? (
                <p className="text-sm text-destructive">{formErrors.review}</p>
            ) : null}

            <div>
                <Button type="submit" size="sm" disabled={processing}>
                    Submit review
                </Button>
            </div>
        </form>
    );
}
