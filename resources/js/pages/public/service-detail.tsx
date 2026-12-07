import { Form, Head, Link } from '@inertiajs/react';
import {
    ArrowLeft,
    CalendarClock,
    Check,
    Globe2,
    Languages,
} from 'lucide-react';
import { StatusBadge } from '@/components/marketplace/status-badge';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import {
    Card,
    CardContent,
    CardDescription,
    CardHeader,
    CardTitle,
} from '@/components/ui/card';
import { formatMoney } from '@/types/marketplace';
import type { ConsultationType, ServiceListing } from '@/types/marketplace';

export default function ServiceDetail({
    listing: service,
    consultations,
}: {
    listing: ServiceListing;
    consultations: ConsultationType[];
}) {
    const pricingLabel =
        service.pricingMethod === 'quote' || service.price === null
            ? 'Request a quote'
            : `${service.pricingMethod === 'both' ? 'From ' : ''}${formatMoney(service.price, service.currency)}`;

    return (
        <>
            <Head title={service.name} />
            <div className="mx-auto flex max-w-[1280px] flex-col gap-6 px-6 py-10 sm:px-8 lg:py-14">
                <Link
                    href="/services"
                    className="inline-flex items-center gap-1.5 text-sm font-medium text-muted-foreground hover:text-foreground"
                >
                    <ArrowLeft aria-hidden="true" className="size-4" />
                    Back to services
                </Link>

                <div className="grid items-start gap-6 lg:grid-cols-[1.618fr_1fr]">
                    <div className="flex min-w-0 flex-col gap-6">
                        <header className="flex flex-col gap-3">
                            <div className="flex flex-wrap gap-2">
                                <Badge variant="secondary">
                                    {service.category}
                                </Badge>
                                <Badge variant="outline">
                                    {service.providerTypeLabel}
                                </Badge>
                            </div>
                            <h1 className="text-3xl font-semibold tracking-tight text-balance">
                                {service.name}
                            </h1>
                            <p className="text-base text-pretty text-muted-foreground">
                                {service.shortDescription}
                            </p>
                            <p className="text-sm">
                                Provided by{' '}
                                <Link
                                    href={`/providers/${service.providerId}`}
                                    className="font-medium text-primary hover:underline"
                                >
                                    {service.providerName}
                                </Link>
                                {service.providerLocation ? (
                                    <span className="text-muted-foreground">
                                        {' '}
                                        · {service.providerLocation}
                                    </span>
                                ) : null}
                            </p>
                        </header>

                        <Card className="py-0">
                            <CardHeader className="px-5 pt-5 pb-2">
                                <CardTitle>What is included</CardTitle>
                            </CardHeader>
                            <CardContent className="px-5 pb-5">
                                <ul className="flex flex-col gap-2">
                                    {service.deliverables.map((item) => (
                                        <li
                                            key={item}
                                            className="flex items-start gap-2 text-sm"
                                        >
                                            <Check
                                                aria-hidden="true"
                                                className="mt-0.5 size-4 shrink-0 text-primary"
                                            />
                                            {item}
                                        </li>
                                    ))}
                                </ul>
                            </CardContent>
                        </Card>

                        <Card className="py-0">
                            <CardHeader className="px-5 pt-5 pb-2">
                                <CardTitle>Before you start</CardTitle>
                                <CardDescription>
                                    Information or documents you may need to
                                    provide.
                                </CardDescription>
                            </CardHeader>
                            <CardContent className="px-5 pb-5">
                                <ul className="list-disc ps-5 text-sm">
                                    {service.prerequisites.map((item) => (
                                        <li key={item}>{item}</li>
                                    ))}
                                </ul>
                            </CardContent>
                        </Card>

                        <Card className="py-0">
                            <CardHeader className="px-5 pt-5 pb-2">
                                <CardTitle>
                                    Cancellation and refund terms
                                </CardTitle>
                            </CardHeader>
                            <CardContent className="px-5 pb-5">
                                <p className="text-sm text-pretty text-muted-foreground">
                                    {service.terms}
                                </p>
                            </CardContent>
                        </Card>
                    </div>

                    <aside className="flex flex-col gap-4 lg:sticky lg:top-24">
                        <Card className="py-0">
                            <CardContent className="flex flex-col gap-4 px-5 py-5">
                                <div>
                                    <p className="text-sm text-muted-foreground">
                                        Pricing
                                    </p>
                                    <p className="text-2xl font-semibold">
                                        {pricingLabel}
                                    </p>
                                </div>
                                <ul className="flex flex-col gap-2 text-sm text-muted-foreground">
                                    <li className="flex items-center gap-2">
                                        <Globe2
                                            aria-hidden="true"
                                            className="size-4 shrink-0"
                                        />
                                        {service.destinations.join(', ')}
                                    </li>
                                    <li className="flex items-center gap-2">
                                        <Languages
                                            aria-hidden="true"
                                            className="size-4 shrink-0"
                                        />
                                        {service.languages.join(', ')}
                                    </li>
                                    <li className="flex items-center gap-2">
                                        <CalendarClock
                                            aria-hidden="true"
                                            className="size-4 shrink-0"
                                        />
                                        {service.estimatedDuration} — not a
                                        guaranteed date
                                    </li>
                                </ul>
                                {service.price !== null &&
                                (service.pricingMethod === 'fixed' ||
                                    service.pricingMethod === 'both') ? (
                                    <Form
                                        action={`/services/${service.id}/purchase`}
                                        method="post"
                                        disableWhileProcessing
                                        className="flex flex-col gap-2"
                                    >
                                        {({ processing, errors }) => (
                                            <>
                                                <Button
                                                    type="submit"
                                                    disabled={processing}
                                                >
                                                    Buy now ·{' '}
                                                    {formatMoney(
                                                        service.price as number,
                                                        service.currency,
                                                    )}
                                                </Button>
                                                {errors.purchase ? (
                                                    <p
                                                        role="alert"
                                                        className="text-sm font-medium text-red-600"
                                                    >
                                                        {errors.purchase}
                                                    </p>
                                                ) : null}
                                            </>
                                        )}
                                    </Form>
                                ) : null}
                                <Button variant="outline" asChild>
                                    <Link
                                        href={`/services/${service.id}/inquire`}
                                    >
                                        Send an inquiry
                                    </Link>
                                </Button>
                                <Button variant="outline" asChild>
                                    <Link
                                        href={`/providers/${service.providerId}#consultations`}
                                    >
                                        Book a consultation
                                    </Link>
                                </Button>
                                <p className="text-xs text-pretty text-muted-foreground">
                                    Providers offer assistance. The relevant
                                    authority makes the visa decision, and no
                                    outcome is guaranteed.
                                </p>
                            </CardContent>
                        </Card>

                        {consultations.length > 0 ? (
                            <Card className="py-0">
                                <CardHeader className="px-5 pt-5 pb-2">
                                    <CardTitle className="text-base">
                                        Consultations with this provider
                                    </CardTitle>
                                </CardHeader>
                                <CardContent className="flex flex-col gap-3 px-5 pb-5">
                                    {consultations.map((consultation) => (
                                        <div
                                            key={consultation.id}
                                            className="flex items-start justify-between gap-3"
                                        >
                                            <div className="min-w-0">
                                                <p className="text-sm font-medium text-pretty">
                                                    {consultation.title}
                                                </p>
                                                <p className="text-xs text-muted-foreground">
                                                    {
                                                        consultation.durationMinutes
                                                    }{' '}
                                                    min ·{' '}
                                                    {consultation.format.replace(
                                                        '_',
                                                        ' ',
                                                    )}{' '}
                                                    ·{' '}
                                                    {consultation.isFree
                                                        ? 'Free'
                                                        : formatMoney(
                                                              consultation.price ??
                                                                  0,
                                                              consultation.currency,
                                                          )}
                                                </p>
                                            </div>
                                            <StatusBadge
                                                status={
                                                    consultation.isFree
                                                        ? 'approved'
                                                        : 'awaiting_payment'
                                                }
                                                label={
                                                    consultation.isFree
                                                        ? 'Free'
                                                        : 'Paid'
                                                }
                                            />
                                        </div>
                                    ))}
                                </CardContent>
                            </Card>
                        ) : null}
                    </aside>
                </div>
            </div>
        </>
    );
}
