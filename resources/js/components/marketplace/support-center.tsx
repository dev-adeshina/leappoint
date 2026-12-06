import { Form, Head, Link } from '@inertiajs/react';
import { ArrowRight, LifeBuoy } from 'lucide-react';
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
import { cn } from '@/lib/utils';

export interface SupportCaseRow {
    id: string;
    subject: string;
    openedByName: string;
    relatedLabel: string;
    status: string;
    createdAtLabel: string;
    description?: string;
    reference: string;
    repliesCount: number;
}

const inputClasses = 'h-11 rounded-lg bg-white';
const textareaClasses =
    'border-input placeholder:text-muted-foreground focus-visible:ring-ring min-h-28 w-full rounded-lg border bg-white px-3 py-2 text-sm shadow-sm outline-none focus-visible:ring-[3px]';

export function SupportCenter({
    cases,
    relatedConversation,
    relatedReview = null,
    baseUrl,
}: {
    cases: SupportCaseRow[];
    relatedConversation: { id: string; label: string } | null;
    relatedReview?: { id: string; label: string } | null;
    baseUrl: string;
}) {
    return (
        <>
            <Head title="Support" />
            <div className="flex flex-col gap-6">
                <div className="flex flex-col gap-1">
                    <h1 className="flex items-center gap-2 text-2xl font-semibold">
                        <LifeBuoy aria-hidden="true" className="size-5" />
                        Support
                    </h1>
                    <p className="text-sm text-muted-foreground">
                        Open a case for a question, a problem with an order or
                        appointment, or a report about a conversation.
                    </p>
                </div>

                <Card className="py-0">
                    <CardHeader className="px-5 pt-5 pb-2">
                        <CardTitle className="text-base">
                            New support case
                        </CardTitle>
                        {relatedConversation ? (
                            <CardDescription>
                                This report is linked to{' '}
                                {relatedConversation.label}.
                            </CardDescription>
                        ) : relatedReview ? (
                            <CardDescription>
                                This report is linked to {relatedReview.label}.
                            </CardDescription>
                        ) : null}
                    </CardHeader>
                    <CardContent className="px-5 pb-5">
                        <Form
                            action={`${baseUrl}/support`}
                            method="post"
                            disableWhileProcessing
                            resetOnSuccess
                            className="flex flex-col gap-4"
                        >
                            {({ processing, errors }) => (
                                <>
                                    {relatedConversation ? (
                                        <input
                                            type="hidden"
                                            name="relatedConversationId"
                                            value={relatedConversation.id}
                                        />
                                    ) : null}
                                    {!relatedConversation && relatedReview ? (
                                        <input
                                            type="hidden"
                                            name="relatedReviewId"
                                            value={relatedReview.id}
                                        />
                                    ) : null}
                                    <div className="grid gap-2">
                                        <Label htmlFor="support-subject">
                                            Subject
                                        </Label>
                                        <Input
                                            id="support-subject"
                                            name="subject"
                                            required
                                            className={inputClasses}
                                        />
                                        {errors.subject ? (
                                            <p
                                                role="alert"
                                                className="text-sm font-medium text-red-600"
                                            >
                                                {errors.subject}
                                            </p>
                                        ) : null}
                                    </div>
                                    <div className="grid gap-2">
                                        <Label htmlFor="support-description">
                                            What happened?
                                        </Label>
                                        <textarea
                                            id="support-description"
                                            name="description"
                                            required
                                            className={textareaClasses}
                                        />
                                        {errors.description ? (
                                            <p
                                                role="alert"
                                                className="text-sm font-medium text-red-600"
                                            >
                                                {errors.description}
                                            </p>
                                        ) : null}
                                    </div>
                                    <Button
                                        type="submit"
                                        className="w-fit"
                                        disabled={processing}
                                    >
                                        Open support case
                                    </Button>
                                </>
                            )}
                        </Form>
                    </CardContent>
                </Card>

                <section
                    aria-labelledby="support-cases"
                    className="flex flex-col gap-3"
                >
                    <h2 id="support-cases" className="font-semibold">
                        Your support cases
                    </h2>

                    {cases.length > 0 ? (
                        cases.map((item) => (
                            <Card key={item.id} className="py-0">
                                <CardContent className="flex flex-col gap-2 px-5 py-4 sm:flex-row sm:items-center">
                                    <div className="min-w-0 flex-1">
                                        <p className="font-medium text-pretty">
                                            {item.subject}
                                        </p>
                                        <p className="text-sm text-muted-foreground">
                                            {item.reference} ·{' '}
                                            {item.relatedLabel} · Opened{' '}
                                            {item.createdAtLabel}
                                            {item.repliesCount > 0
                                                ? ` · ${item.repliesCount} ${item.repliesCount === 1 ? 'reply' : 'replies'}`
                                                : ''}
                                        </p>
                                    </div>
                                    <span
                                        className={cn(
                                            'rounded-full border px-2.5 py-0.5 text-xs font-medium',
                                            item.status === 'resolved'
                                                ? 'border-emerald-200 bg-emerald-50 text-emerald-800'
                                                : item.status === 'in_progress'
                                                  ? 'border-blue-200 bg-blue-50 text-blue-800'
                                                  : 'border-amber-200 bg-amber-50 text-amber-800',
                                        )}
                                    >
                                        {item.status.replace('_', ' ')}
                                    </span>
                                    <Button
                                        size="sm"
                                        variant="outline"
                                        asChild
                                    >
                                        <Link
                                            href={`${baseUrl}/support/${item.id}`}
                                        >
                                            Open
                                            <ArrowRight aria-hidden="true" />
                                        </Link>
                                    </Button>
                                </CardContent>
                            </Card>
                        ))
                    ) : (
                        <p className="text-sm text-muted-foreground">
                            No support cases yet.
                        </p>
                    )}
                </section>
            </div>
        </>
    );
}
