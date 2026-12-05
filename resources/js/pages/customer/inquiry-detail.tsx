import { Form, Head, Link } from '@inertiajs/react';
import { ArrowLeft, CheckCircle2 } from 'lucide-react';
import { PageHeader } from '@/components/marketplace/page-header';
import { StatusBadge } from '@/components/marketplace/status-badge';
import { Button } from '@/components/ui/button';
import {
    Card,
    CardContent,
    CardDescription,
    CardHeader,
    CardTitle,
} from '@/components/ui/card';
import { Spinner } from '@/components/ui/spinner';
import { formatMoney } from '@/types/marketplace';
import type { Inquiry, Quote } from '@/types/marketplace';

export default function CustomerInquiryDetail({
    inquiry,
    quote,
    orderId,
}: {
    inquiry: Inquiry;
    quote: Quote | null;
    orderId: string | null;
}) {
    return (
        <>
            <Head title={`Inquiry ${inquiry.reference}`} />
            <div className="flex flex-col gap-6">
                <Link
                    href="/customer/orders"
                    className="inline-flex w-fit items-center gap-1.5 text-sm font-medium text-muted-foreground hover:text-foreground"
                >
                    <ArrowLeft aria-hidden="true" className="size-4" />
                    Back to my services
                </Link>

                <PageHeader
                    title={inquiry.subject}
                    description={`${inquiry.providerName} · ${inquiry.reference} · Sent ${inquiry.createdAtLabel}`}
                    actions={<StatusBadge status={inquiry.status} />}
                />

                <div className="grid items-start gap-6 lg:grid-cols-[1.618fr_1fr]">
                    <div className="flex min-w-0 flex-col gap-6">
                        <Card className="py-0">
                            <CardHeader className="px-5 pt-5 pb-2">
                                <CardTitle className="text-base">
                                    Your message
                                </CardTitle>
                                <CardDescription>
                                    {inquiry.serviceName}
                                </CardDescription>
                            </CardHeader>
                            <CardContent className="px-5 pb-5">
                                <blockquote className="rounded-xl bg-muted/60 px-4 py-3 text-sm text-pretty">
                                    {inquiry.message}
                                </blockquote>
                            </CardContent>
                        </Card>

                        {quote ? (
                            <Card className="py-0">
                                <CardHeader className="gap-1 px-5 pt-5 pb-2">
                                    <div className="flex flex-wrap items-center gap-2">
                                        <CardTitle className="text-base">
                                            Quote from {inquiry.providerName}
                                        </CardTitle>
                                        <StatusBadge
                                            status={
                                                quote.status === 'accepted'
                                                    ? 'approved'
                                                    : quote.status ===
                                                        'declined'
                                                      ? 'rejected'
                                                      : 'quote_sent'
                                            }
                                            label={
                                                quote.status === 'accepted'
                                                    ? 'Accepted'
                                                    : quote.status ===
                                                        'declined'
                                                      ? 'Declined'
                                                      : 'Quote sent'
                                            }
                                        />
                                    </div>
                                    <CardDescription>
                                        Review the amount and terms before
                                        accepting. Payment is collected in Phase
                                        2 — accepting now creates your order and
                                        progress tracker.
                                    </CardDescription>
                                </CardHeader>
                                <CardContent className="flex flex-col gap-3 px-5 pb-6">
                                    <p className="text-2xl font-bold">
                                        {formatMoney(
                                            quote.amount,
                                            quote.currency,
                                        )}
                                    </p>
                                    <p className="text-sm text-pretty text-muted-foreground">
                                        {quote.terms}
                                    </p>
                                    {quote.expiresAtLabel ? (
                                        <p className="text-xs text-muted-foreground">
                                            {quote.expiresAtLabel}
                                        </p>
                                    ) : null}

                                    {quote.status === 'sent' ? (
                                        <div className="flex flex-wrap gap-2 border-t pt-4">
                                            <Form
                                                action={`/customer/quotes/${quote.id}/accept`}
                                                method="post"
                                                disableWhileProcessing
                                            >
                                                {({ processing }) => (
                                                    <Button
                                                        type="submit"
                                                        disabled={processing}
                                                    >
                                                        {processing && (
                                                            <Spinner />
                                                        )}
                                                        Accept quote
                                                    </Button>
                                                )}
                                            </Form>
                                            <Form
                                                action={`/customer/quotes/${quote.id}/decline`}
                                                method="post"
                                                disableWhileProcessing
                                            >
                                                {({ processing }) => (
                                                    <Button
                                                        type="submit"
                                                        variant="outline"
                                                        disabled={processing}
                                                    >
                                                        {processing && (
                                                            <Spinner />
                                                        )}
                                                        Decline
                                                    </Button>
                                                )}
                                            </Form>
                                        </div>
                                    ) : quote.status === 'accepted' ? (
                                        <p className="flex items-center gap-2 pt-1 text-sm font-medium text-emerald-700 dark:text-emerald-300">
                                            <CheckCircle2
                                                aria-hidden="true"
                                                className="size-4.5"
                                            />
                                            Accepted — your order and case
                                            tracker have been created.
                                            {orderId ? (
                                                <Link
                                                    className="text-primary hover:underline"
                                                    href={`/customer/orders/${orderId}`}
                                                >
                                                    Open your case
                                                </Link>
                                            ) : null}
                                        </p>
                                    ) : (
                                        <p className="text-sm text-pretty text-muted-foreground">
                                            You declined this quote. You can ask
                                            the provider questions in your
                                            messages.
                                        </p>
                                    )}
                                </CardContent>
                            </Card>
                        ) : (
                            <Card className="py-0">
                                <CardContent className="px-5 py-5">
                                    <p className="text-sm text-pretty text-muted-foreground">
                                        No quote yet. The provider can reply in
                                        your messages or send a quote from their
                                        workspace — it will appear here.
                                    </p>
                                </CardContent>
                            </Card>
                        )}
                    </div>

                    <aside className="flex flex-col gap-4 lg:sticky lg:top-24">
                        <Card className="py-0">
                            <CardHeader className="px-5 pt-5 pb-2">
                                <CardTitle className="text-base">
                                    Inquiry details
                                </CardTitle>
                            </CardHeader>
                            <CardContent className="flex flex-col gap-2.5 px-5 pb-5 text-sm">
                                <div className="flex justify-between gap-3">
                                    <span className="text-muted-foreground">
                                        Provider
                                    </span>
                                    <span className="text-right font-medium text-pretty">
                                        {inquiry.providerName}
                                    </span>
                                </div>
                                <div className="flex justify-between gap-3">
                                    <span className="text-muted-foreground">
                                        Service
                                    </span>
                                    <span className="text-right font-medium text-pretty">
                                        {inquiry.serviceName}
                                    </span>
                                </div>
                                <div className="flex justify-between gap-3">
                                    <span className="text-muted-foreground">
                                        Reference
                                    </span>
                                    <span className="font-medium">
                                        {inquiry.reference}
                                    </span>
                                </div>
                                <div className="flex justify-between gap-3">
                                    <span className="text-muted-foreground">
                                        Status
                                    </span>
                                    <StatusBadge status={inquiry.status} />
                                </div>
                                <Button
                                    variant="outline"
                                    size="sm"
                                    className="mt-2 w-fit"
                                    asChild
                                >
                                    <Link href="/customer/messages">
                                        Open messages
                                    </Link>
                                </Button>
                            </CardContent>
                        </Card>
                    </aside>
                </div>
            </div>
        </>
    );
}
