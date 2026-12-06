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
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Spinner } from '@/components/ui/spinner';
import { formatMoney } from '@/types/marketplace';
import type { Inquiry, Quote } from '@/types/marketplace';

const inputClasses = 'h-11 rounded-lg bg-white';
const textareaClasses =
    'border-input bg-white placeholder:text-muted-foreground focus-visible:ring-ring w-full rounded-lg border px-3 py-2 text-sm shadow-sm outline-none focus-visible:ring-[3px]';

export default function ProviderInquiryDetail({
    inquiry,
    quote,
    currencies = ['NGN', 'USD', 'GBP', 'EUR', 'ZAR', 'KES', 'GHS'],
    defaultCurrency = 'NGN',
}: {
    inquiry: Inquiry;
    quote: Quote | null;
    currencies?: string[];
    defaultCurrency?: string;
}) {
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

                        {quote ? (
                            <Card className="py-0">
                                <CardHeader className="gap-1 px-5 pt-5 pb-2">
                                    <div className="flex flex-wrap items-center gap-2">
                                        <CardTitle className="text-base">
                                            Quote{' '}
                                            {quote.status === 'accepted'
                                                ? 'accepted'
                                                : quote.status === 'declined'
                                                  ? 'declined'
                                                  : 'sent'}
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
                                </CardHeader>
                                <CardContent className="flex flex-col gap-2 px-5 pb-5 text-sm">
                                    <p className="text-xl font-bold">
                                        {formatMoney(
                                            quote.amount,
                                            quote.currency,
                                        )}
                                    </p>
                                    <p className="text-pretty text-muted-foreground">
                                        {quote.terms}
                                    </p>
                                    {quote.expiresAtLabel ? (
                                        <p className="text-xs text-muted-foreground">
                                            {quote.expiresAtLabel}
                                        </p>
                                    ) : null}
                                    {quote.status === 'accepted' ? (
                                        <p className="flex items-center gap-2 pt-1 font-medium text-emerald-700 dark:text-emerald-300">
                                            <CheckCircle2
                                                aria-hidden="true"
                                                className="size-4.5"
                                            />
                                            Accepted — this inquiry became a
                                            service order.
                                        </p>
                                    ) : quote.status === 'declined' ? (
                                        <p className="text-xs text-pretty text-muted-foreground">
                                            The customer declined this quote.
                                            You can follow up in the
                                            conversation.
                                        </p>
                                    ) : (
                                        <p className="text-xs text-pretty text-muted-foreground">
                                            Waiting for the customer to accept
                                            or decline. Payment is collected in
                                            Phase 2.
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
                                    <Form
                                        action={`/provider/inquiries/${inquiry.id}/quote`}
                                        method="post"
                                        disableWhileProcessing
                                        className="flex flex-col gap-4"
                                    >
                                        {({ processing, errors }) => (
                                            <>
                                                <div className="grid gap-4 sm:grid-cols-[1fr_140px]">
                                                    <div className="grid gap-2">
                                                        <Label htmlFor="quote-amount">
                                                            Amount
                                                        </Label>
                                                        <Input
                                                            id="quote-amount"
                                                            name="amount"
                                                            type="number"
                                                            min="0.01"
                                                            step="0.01"
                                                            required
                                                            placeholder="e.g. 450"
                                                            className={
                                                                inputClasses
                                                            }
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
                                                            defaultValue={
                                                                defaultCurrency
                                                            }
                                                        >
                                                            {currencies.map(
                                                                (currency) => (
                                                                    <option
                                                                        key={
                                                                            currency
                                                                        }
                                                                        value={
                                                                            currency
                                                                        }
                                                                    >
                                                                        {
                                                                            currency
                                                                        }
                                                                    </option>
                                                                ),
                                                            )}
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
                                                        className={
                                                            textareaClasses
                                                        }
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
                                                    disabled={processing}
                                                    className="h-11 w-full bg-bauhaus-blue text-white shadow-[3px_3px_0_0_var(--ink)] hover:bg-[#173FA8] sm:w-fit sm:px-8"
                                                >
                                                    {processing && <Spinner />}
                                                    Send quote to customer
                                                </Button>
                                            </>
                                        )}
                                    </Form>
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
