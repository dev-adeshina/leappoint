import { Head, Link } from '@inertiajs/react';
import { ArrowLeft, CheckCircle2 } from 'lucide-react';
import { useState } from 'react';
import type { FormEvent } from 'react';
import { EmptyState } from '@/components/marketplace/empty-state';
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
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { mockInquiries, mockQuotes } from '@/data/mock';
import { formatMoney } from '@/types/marketplace';
import type { Quote } from '@/types/marketplace';

function formString(data: FormData, key: string): string {
    const value = data.get(key);

    return typeof value === 'string' ? value.trim() : '';
}

const inputClasses = 'h-11 rounded-lg bg-white';
const textareaClasses =
    'border-input bg-white placeholder:text-muted-foreground focus-visible:ring-ring w-full rounded-lg border px-3 py-2 text-sm shadow-sm outline-none focus-visible:ring-[3px]';

export default function ProviderInquiryDetail({
    inquiryId,
}: {
    inquiryId: string;
}) {
    const inquiry = mockInquiries.find((item) => item.id === inquiryId);
    const existingQuote = inquiry
        ? mockQuotes.find((quote) => quote.inquiryId === inquiry.id)
        : undefined;
    const [sentQuote, setSentQuote] = useState<Quote | null>(null);
    const [errors, setErrors] = useState<{ amount?: string; terms?: string }>(
        {},
    );

    if (!inquiry) {
        return (
            <>
                <Head title="Inquiry not found" />
                <EmptyState
                    title="Inquiry not found"
                    description="This inquiry is not available in the prototype data."
                    action={
                        <Button variant="outline" asChild>
                            <Link href="/provider/inquiries">
                                Back to inquiries
                            </Link>
                        </Button>
                    }
                />
            </>
        );
    }

    const activeQuote = sentQuote ?? existingQuote;

    const handleSendQuote = (event: FormEvent<HTMLFormElement>) => {
        event.preventDefault();
        const data = new FormData(event.currentTarget);
        const amount = Number(formString(data, 'amount'));
        const terms = formString(data, 'terms');
        const nextErrors: { amount?: string; terms?: string } = {};

        if (!amount || amount <= 0) {
            nextErrors.amount = 'Enter a quote amount above zero.';
        }

        if (terms.length < 10) {
            nextErrors.terms =
                'Describe the quote terms in at least 10 characters.';
        }

        setErrors(nextErrors);

        if (Object.keys(nextErrors).length > 0) {
            return;
        }

        setSentQuote({
            id: `quote-local-${Date.now()}`,
            inquiryId: inquiry.id,
            amount,
            currency: formString(data, 'currency') || 'GBP',
            terms,
            status: 'sent',
        });
    };

    return (
        <>
            <Head title={`Inquiry ${inquiry.reference}`} />
            <div className="flex flex-col gap-6">
                <Link
                    href="/provider/inquiries"
                    className="inline-flex w-fit items-center gap-1.5 text-sm font-medium text-muted-foreground hover:text-foreground"
                >
                    <ArrowLeft aria-hidden="true" className="size-4" />
                    Back to inquiries
                </Link>

                <PageHeader
                    title={inquiry.subject}
                    description={`${inquiry.customerName} · ${inquiry.reference} · Received ${inquiry.createdAtLabel}`}
                    actions={<StatusBadge status={inquiry.status} />}
                />

                <div className="grid items-start gap-6 lg:grid-cols-[1.618fr_1fr]">
                    <div className="flex min-w-0 flex-col gap-6">
                        <Card className="py-0">
                            <CardHeader className="px-5 pt-5 pb-2">
                                <CardTitle className="text-base">
                                    Customer message
                                </CardTitle>
                                <CardDescription>
                                    {inquiry.serviceName} — via{' '}
                                    {inquiry.providerName}
                                </CardDescription>
                            </CardHeader>
                            <CardContent className="px-5 pb-5">
                                <blockquote className="rounded-xl bg-muted/60 px-4 py-3 text-sm text-pretty">
                                    {inquiry.message}
                                </blockquote>
                                <div className="mt-4">
                                    <Button variant="outline" size="sm" asChild>
                                        <Link href="/provider/messages">
                                            Reply in case-linked conversation
                                        </Link>
                                    </Button>
                                </div>
                            </CardContent>
                        </Card>

                        {activeQuote ? (
                            <Card className="py-0">
                                <CardHeader className="gap-1 px-5 pt-5 pb-2">
                                    <div className="flex flex-wrap items-center gap-2">
                                        <CardTitle className="text-base">
                                            Quote{' '}
                                            {activeQuote.status === 'accepted'
                                                ? 'accepted'
                                                : activeQuote.status === 'sent'
                                                  ? 'sent'
                                                  : ''}
                                        </CardTitle>
                                        <StatusBadge
                                            status={
                                                activeQuote.status ===
                                                'accepted'
                                                    ? 'approved'
                                                    : 'quote_sent'
                                            }
                                            label={
                                                activeQuote.status ===
                                                'accepted'
                                                    ? 'Accepted'
                                                    : 'Quote sent'
                                            }
                                        />
                                    </div>
                                </CardHeader>
                                <CardContent className="flex flex-col gap-2 px-5 pb-5 text-sm">
                                    <p className="text-xl font-bold">
                                        {formatMoney(
                                            activeQuote.amount,
                                            activeQuote.currency,
                                        )}
                                    </p>
                                    <p className="text-pretty text-muted-foreground">
                                        {activeQuote.terms}
                                    </p>
                                    {activeQuote.expiresAtLabel ? (
                                        <p className="text-xs text-muted-foreground">
                                            {activeQuote.expiresAtLabel}
                                        </p>
                                    ) : null}
                                    {activeQuote.status === 'accepted' ? (
                                        <p className="flex items-center gap-2 pt-1 font-medium text-emerald-700 dark:text-emerald-300">
                                            <CheckCircle2
                                                aria-hidden="true"
                                                className="size-4.5"
                                            />
                                            Accepted — this inquiry became a
                                            service order.
                                        </p>
                                    ) : (
                                        <p className="text-xs text-pretty text-muted-foreground">
                                            The customer can accept or decline.
                                            Payment is collected in Phase 2 —
                                            nothing is charged by this
                                            prototype.
                                        </p>
                                    )}
                                </CardContent>
                            </Card>
                        ) : (
                            <Card className="py-0">
                                <CardHeader className="px-5 pt-5 pb-2">
                                    <CardTitle className="text-base">
                                        Send a quote
                                    </CardTitle>
                                    <CardDescription>
                                        The customer sees the amount, currency
                                        and terms before accepting. Review
                                        before sending.
                                    </CardDescription>
                                </CardHeader>
                                <CardContent className="px-5 pb-6">
                                    <form
                                        onSubmit={handleSendQuote}
                                        noValidate
                                        className="flex flex-col gap-4"
                                    >
                                        <div className="grid gap-4 sm:grid-cols-[1fr_140px]">
                                            <div className="grid gap-2">
                                                <Label htmlFor="quote-amount">
                                                    Amount
                                                </Label>
                                                <Input
                                                    id="quote-amount"
                                                    name="amount"
                                                    type="number"
                                                    min="1"
                                                    step="0.01"
                                                    required
                                                    placeholder="e.g. 450"
                                                    className={inputClasses}
                                                    aria-invalid={Boolean(
                                                        errors.amount,
                                                    )}
                                                />
                                                {errors.amount ? (
                                                    <p
                                                        role="alert"
                                                        className="text-sm text-red-600 dark:text-red-400"
                                                    >
                                                        {errors.amount}
                                                    </p>
                                                ) : null}
                                            </div>
                                            <div className="grid gap-2">
                                                <Label htmlFor="quote-currency">
                                                    Currency
                                                </Label>
                                                <select
                                                    id="quote-currency"
                                                    name="currency"
                                                    className="h-11 w-full rounded-lg border border-input bg-white px-3 text-sm shadow-sm outline-none focus-visible:ring-[3px] focus-visible:ring-ring"
                                                    defaultValue="GBP"
                                                >
                                                    <option value="GBP">
                                                        GBP
                                                    </option>
                                                    <option value="USD">
                                                        USD
                                                    </option>
                                                    <option value="EUR">
                                                        EUR
                                                    </option>
                                                </select>
                                            </div>
                                        </div>

                                        <div className="grid gap-2">
                                            <Label htmlFor="quote-terms">
                                                Terms
                                            </Label>
                                            <textarea
                                                id="quote-terms"
                                                name="terms"
                                                required
                                                rows={4}
                                                placeholder="What is included, what is excluded, cancellation terms…"
                                                className={textareaClasses}
                                                aria-invalid={Boolean(
                                                    errors.terms,
                                                )}
                                            />
                                            {errors.terms ? (
                                                <p
                                                    role="alert"
                                                    className="text-sm text-red-600 dark:text-red-400"
                                                >
                                                    {errors.terms}
                                                </p>
                                            ) : null}
                                        </div>

                                        <Button
                                            type="submit"
                                            className="h-11 w-full bg-bauhaus-blue text-white shadow-[3px_3px_0_0_var(--ink)] hover:bg-[#173FA8] sm:w-fit sm:px-8"
                                        >
                                            Send quote to customer
                                        </Button>
                                        <p className="text-xs text-pretty text-muted-foreground">
                                            Prototype: sending records the quote
                                            in this browser session only. The
                                            live product notifies the customer
                                            and tracks acceptance, payment and
                                            expiry.
                                        </p>
                                    </form>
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
                                        Customer
                                    </span>
                                    <span className="font-medium">
                                        {inquiry.customerName}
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
                            </CardContent>
                        </Card>
                    </aside>
                </div>
            </div>
        </>
    );
}
