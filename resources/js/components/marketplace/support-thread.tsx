import { Form, Head, Link } from '@inertiajs/react';
import { ArrowLeft, Send } from 'lucide-react';
import { Button } from '@/components/ui/button';
import {
    Card,
    CardContent,
    CardDescription,
    CardHeader,
    CardTitle,
} from '@/components/ui/card';
import { cn } from '@/lib/utils';

export interface SupportReplyRow {
    id: string;
    authorName: string;
    isStaff: boolean;
    body: string;
    createdAtLabel: string;
}

export interface SupportThreadCase {
    id: string;
    subject: string;
    reference: string;
    status: string;
    relatedLabel: string;
    description: string;
    createdAtLabel: string;
    replies: SupportReplyRow[];
}

const textareaClasses =
    'border-input placeholder:text-muted-foreground focus-visible:ring-ring min-h-24 w-full rounded-lg border bg-white px-3 py-2 text-sm shadow-sm outline-none focus-visible:ring-[3px]';

export function SupportThread({
    supportCase,
    baseUrl,
}: {
    supportCase: SupportThreadCase;
    baseUrl: string;
}) {
    return (
        <>
            <Head title={supportCase.subject} />
            <div className="flex flex-col gap-6">
                <Link
                    href={`${baseUrl}/support`}
                    className="inline-flex w-fit items-center gap-1.5 text-sm font-medium text-muted-foreground hover:text-foreground"
                >
                    <ArrowLeft aria-hidden="true" className="size-4" />
                    Back to support
                </Link>

                <Card className="py-0">
                    <CardHeader className="px-5 pt-5 pb-2">
                        <CardTitle className="text-base">
                            {supportCase.subject}
                        </CardTitle>
                        <CardDescription>
                            {supportCase.reference} ·{' '}
                            {supportCase.relatedLabel} · Opened{' '}
                            {supportCase.createdAtLabel} · Status:{' '}
                            {supportCase.status.replace('_', ' ')}
                        </CardDescription>
                    </CardHeader>
                    <CardContent className="flex flex-col gap-4 px-5 pb-5">
                        <p className="rounded-lg bg-muted/60 px-4 py-3 text-sm text-pretty">
                            {supportCase.description}
                        </p>

                        <div className="flex flex-col gap-3">
                            {supportCase.replies.map((reply) => (
                                <div
                                    key={reply.id}
                                    className={cn(
                                        'max-w-[85%] rounded-xl border px-4 py-3 text-sm',
                                        reply.isStaff
                                            ? 'border-blue-200 bg-blue-50 dark:border-blue-900 dark:bg-blue-950'
                                            : 'ms-auto bg-white',
                                    )}
                                >
                                    <p className="font-medium">
                                        {reply.authorName}
                                        {reply.isStaff ? ' · Support' : ''}
                                    </p>
                                    <p className="text-pretty">{reply.body}</p>
                                    <p className="mt-1 text-xs text-muted-foreground">
                                        {reply.createdAtLabel}
                                    </p>
                                </div>
                            ))}
                        </div>

                        <Form
                            action={`${baseUrl}/support/${supportCase.id}/reply`}
                            method="post"
                            disableWhileProcessing
                            resetOnSuccess
                            className="flex flex-col gap-2 border-t pt-4"
                        >
                            {({ processing, errors }) => (
                                <>
                                    <label
                                        htmlFor="support-reply"
                                        className="text-sm font-medium"
                                    >
                                        Reply
                                    </label>
                                    <textarea
                                        id="support-reply"
                                        name="body"
                                        required
                                        className={textareaClasses}
                                    />
                                    {errors.body ? (
                                        <p
                                            role="alert"
                                            className="text-sm font-medium text-red-600"
                                        >
                                            {errors.body}
                                        </p>
                                    ) : null}
                                    <Button
                                        type="submit"
                                        size="sm"
                                        className="w-fit"
                                        disabled={processing}
                                    >
                                        <Send aria-hidden="true" />
                                        Send reply
                                    </Button>
                                </>
                            )}
                        </Form>
                    </CardContent>
                </Card>
            </div>
        </>
    );
}
