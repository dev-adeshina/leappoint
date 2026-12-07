import { Form, Head, Link, usePage } from '@inertiajs/react';
import { ArrowLeft, CheckCircle2, Info } from 'lucide-react';
import { PageHeader } from '@/components/marketplace/page-header';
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
import type { ServiceListing } from '@/types/marketplace';

const inputClasses = 'h-11 rounded-lg bg-background text-foreground';
const textareaClasses =
    'border-input bg-background text-foreground placeholder:text-muted-foreground focus-visible:ring-ring w-full rounded-lg border px-3 py-2 text-sm shadow-sm outline-none focus-visible:ring-[3px]';

function FieldError({ message }: { message?: string }) {
    if (!message) {
        return null;
    }

    return (
        <p role="alert" className="text-sm text-red-600 dark:text-red-400">
            {message}
        </p>
    );
}

export default function Inquiry({
    listing: service,
}: {
    listing: ServiceListing;
}) {
    const { auth } = usePage().props;
    const { url } = usePage();
    const params = new URLSearchParams(url.split('?')[1] ?? '');
    const sentReference = params.get('sent');
    const sentSubject = params.get('subject') ?? '';
    const user = auth?.user;

    const pricingLabel =
        service.pricingMethod === 'quote' || service.price === null
            ? 'Request a quote'
            : `${service.pricingMethod === 'both' ? 'From ' : ''}${formatMoney(service.price, service.currency)}`;

    return (
        <>
            <Head title={`Inquire — ${service.name}`} />
            <div className="mx-auto flex max-w-[1280px] flex-col gap-6 px-6 py-10 sm:px-8 lg:py-14">
                <Link
                    href={`/services/${service.id}`}
                    className="inline-flex items-center gap-1.5 text-sm font-medium text-muted-foreground hover:text-foreground"
                >
                    <ArrowLeft aria-hidden="true" className="size-4" />
                    Back to service
                </Link>

                <PageHeader
                    title="Send an inquiry"
                    description="Ask a question or request a quote before you purchase. The provider replies inside your case-linked conversation."
                />

                {sentReference ? (
                    <Card className="py-0">
                        <CardContent className="flex flex-col items-start gap-3 px-6 py-8">
                            <p className="flex items-center gap-2 text-lg font-semibold text-emerald-700 dark:text-emerald-300">
                                <CheckCircle2
                                    aria-hidden="true"
                                    className="size-6 shrink-0"
                                />
                                Inquiry sent
                            </p>
                            <p className="max-w-2xl text-sm text-pretty text-muted-foreground">
                                Reference{' '}
                                <strong className="text-foreground">
                                    {sentReference}
                                </strong>
                                {sentSubject ? <> for “{sentSubject}”</> : null}{' '}
                                to {service.providerName}. It now appears in
                                your messages with status “New inquiry” — the
                                provider can reply or send a quote from there.
                            </p>
                            <div className="flex flex-wrap gap-2 pt-1">
                                <Button asChild>
                                    <Link href="/customer/messages">
                                        View my messages
                                    </Link>
                                </Button>
                                <Button variant="outline" asChild>
                                    <Link href="/services">
                                        Browse more services
                                    </Link>
                                </Button>
                            </div>
                        </CardContent>
                    </Card>
                ) : (
                    <div className="grid items-start gap-6 lg:grid-cols-[1.618fr_1fr]">
                        <Card className="py-0">
                            <CardHeader className="px-5 pt-5 pb-2">
                                <CardTitle>Your inquiry</CardTitle>
                                <CardDescription>
                                    Be specific about your situation — the
                                    provider can then respond accurately or send
                                    a quote.
                                </CardDescription>
                            </CardHeader>
                            <CardContent className="px-5 pb-6">
                                <Form
                                    action={`/services/${service.id}/inquire`}
                                    method="post"
                                    disableWhileProcessing
                                    className="flex flex-col gap-5"
                                >
                                    {({ processing, errors }) => (
                                        <>
                                            <div className="grid gap-5 sm:grid-cols-2">
                                                <div className="grid gap-2">
                                                    <Label htmlFor="inquiry-name">
                                                        Your name
                                                    </Label>
                                                    <Input
                                                        id="inquiry-name"
                                                        name="name"
                                                        required
                                                        autoComplete="name"
                                                        defaultValue={
                                                            user?.name ?? ''
                                                        }
                                                        placeholder="Your full name"
                                                        className={inputClasses}
                                                        aria-invalid={Boolean(
                                                            errors.name,
                                                        )}
                                                    />
                                                    <FieldError
                                                        message={errors.name}
                                                    />
                                                </div>
                                                <div className="grid gap-2">
                                                    <Label htmlFor="inquiry-email">
                                                        Email
                                                    </Label>
                                                    <Input
                                                        id="inquiry-email"
                                                        name="email"
                                                        type="email"
                                                        required
                                                        autoComplete="email"
                                                        defaultValue={
                                                            user?.email ?? ''
                                                        }
                                                        placeholder="you@example.com"
                                                        className={inputClasses}
                                                        aria-invalid={Boolean(
                                                            errors.email,
                                                        )}
                                                    />
                                                    <FieldError
                                                        message={errors.email}
                                                    />
                                                </div>
                                            </div>

                                            <div className="grid gap-2">
                                                <Label htmlFor="inquiry-subject">
                                                    Subject
                                                </Label>
                                                <Input
                                                    id="inquiry-subject"
                                                    name="subject"
                                                    required
                                                    placeholder="e.g. Documents question for September intake"
                                                    className={inputClasses}
                                                    aria-invalid={Boolean(
                                                        errors.subject,
                                                    )}
                                                />
                                                <FieldError
                                                    message={errors.subject}
                                                />
                                            </div>

                                            <div className="grid gap-2">
                                                <Label htmlFor="inquiry-message">
                                                    Message
                                                </Label>
                                                <textarea
                                                    id="inquiry-message"
                                                    name="message"
                                                    required
                                                    minLength={20}
                                                    rows={6}
                                                    placeholder="Tell the provider what you need, your timeline, and any questions…"
                                                    className={textareaClasses}
                                                    aria-invalid={Boolean(
                                                        errors.message,
                                                    )}
                                                />
                                                <FieldError
                                                    message={errors.message}
                                                />
                                            </div>

                                            <div className="grid gap-2 sm:max-w-xs">
                                                <Label htmlFor="inquiry-contact">
                                                    Preferred contact
                                                </Label>
                                                <select
                                                    id="inquiry-contact"
                                                    name="contactPreference"
                                                    className="h-11 w-full rounded-lg border border-input bg-background px-3 text-sm text-foreground shadow-sm outline-none focus-visible:ring-[3px] focus-visible:ring-ring"
                                                    defaultValue="in_app"
                                                >
                                                    <option value="in_app">
                                                        In-app messages + email
                                                        updates
                                                    </option>
                                                    <option value="email">
                                                        Email only
                                                    </option>
                                                </select>
                                            </div>

                                            <p className="light-panel flex items-start gap-2 rounded-xl border bg-[#F4F2ED] px-4 py-3 text-sm text-pretty text-muted-foreground">
                                                <Info
                                                    aria-hidden="true"
                                                    className="mt-0.5 size-4 shrink-0"
                                                />
                                                {user ? (
                                                    <span>
                                                        Sending as{' '}
                                                        <strong className="text-foreground">
                                                            {user.name}
                                                        </strong>
                                                        . The provider’s reply
                                                        stays linked to this
                                                        inquiry in your
                                                        messages.
                                                    </span>
                                                ) : (
                                                    <span>
                                                        You will need a{' '}
                                                        <Link
                                                            href="/customer/register"
                                                            className="font-medium text-primary hover:underline"
                                                        >
                                                            customer account
                                                        </Link>{' '}
                                                        to send this inquiry, so
                                                        replies stay linked to
                                                        your case.
                                                    </span>
                                                )}
                                            </p>

                                            <Button
                                                type="submit"
                                                disabled={processing}
                                                className="h-11 w-full bg-bauhaus-red text-white shadow-[3px_3px_0_0_var(--ink)] hover:bg-[#B91C1C] sm:w-fit sm:px-8"
                                            >
                                                {processing && <Spinner />}
                                                Send inquiry
                                            </Button>
                                        </>
                                    )}
                                </Form>
                            </CardContent>
                        </Card>

                        <aside className="flex flex-col gap-4 lg:sticky lg:top-24">
                            <Card className="py-0">
                                <CardHeader className="px-5 pt-5 pb-2">
                                    <CardTitle className="text-base">
                                        You are contacting
                                    </CardTitle>
                                </CardHeader>
                                <CardContent className="flex flex-col gap-2 px-5 pb-5 text-sm">
                                    <p className="text-base font-medium">
                                        {service.name}
                                    </p>
                                    <p className="text-muted-foreground">
                                        {service.providerName} ·{' '}
                                        {service.providerTypeLabel}
                                    </p>
                                    <p className="pt-1 font-semibold">
                                        {pricingLabel}
                                    </p>
                                    <p className="text-pretty text-muted-foreground">
                                        {service.estimatedDuration} — an
                                        estimate, not a guaranteed date.
                                    </p>
                                </CardContent>
                            </Card>

                            <Card className="py-0">
                                <CardHeader className="px-5 pt-5 pb-2">
                                    <CardTitle className="text-base">
                                        What happens next
                                    </CardTitle>
                                </CardHeader>
                                <CardContent className="px-5 pb-5">
                                    <ol className="flex list-decimal flex-col gap-1.5 ps-5 text-sm text-muted-foreground">
                                        <li>
                                            The provider responds or sends a
                                            quote.
                                        </li>
                                        <li>
                                            You accept, ask questions, or
                                            decline.
                                        </li>
                                        <li>
                                            If you proceed, your order and
                                            progress tracker are created.
                                        </li>
                                    </ol>
                                </CardContent>
                            </Card>
                        </aside>
                    </div>
                )}
            </div>
        </>
    );
}
