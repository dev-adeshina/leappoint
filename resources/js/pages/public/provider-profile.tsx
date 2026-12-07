import { Head, Link } from '@inertiajs/react';
import { ArrowLeft, Clock3, Globe2, Languages, MapPin } from 'lucide-react';
import { AirplaneWatermark } from '@/components/marketplace/airplane-watermark';
import { EmptyState } from '@/components/marketplace/empty-state';
import { PageHeader } from '@/components/marketplace/page-header';
import { ReviewCard, ReviewStars } from '@/components/marketplace/review-card';
import { ServiceCard } from '@/components/marketplace/service-card';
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
import type {
    ConsultationType,
    Provider,
    Review,
    ReviewSummary,
    ServiceListing,
} from '@/types/marketplace';

export default function ProviderProfile({
    provider,
    services,
    consultations,
    reviews = [],
    reviewSummary = { count: 0, average: null },
}: {
    provider: Provider;
    services: ServiceListing[];
    consultations: ConsultationType[];
    reviews?: Review[];
    reviewSummary?: ReviewSummary;
}) {
    return (
        <>
            <Head title={provider.name} />
            <div className="mx-auto flex max-w-[1280px] flex-col gap-8 px-6 py-10 sm:px-8 lg:py-14">
                <Link
                    href="/providers"
                    className="inline-flex items-center gap-1.5 text-sm font-medium text-muted-foreground hover:text-foreground"
                >
                    <ArrowLeft aria-hidden="true" className="size-4" />
                    Back to providers
                </Link>

                <header className="relative flex flex-col gap-4 overflow-hidden rounded-[1.5rem] border-2 border-[#111317] bg-[#111317] px-5 py-8 text-white shadow-[8px_8px_0_0_var(--bauhaus-yellow)] sm:px-8 lg:py-10">
                    <span
                        aria-hidden="true"
                        className="absolute -top-24 -right-24 size-72 rounded-full bg-white/10"
                    />
                    <span
                        aria-hidden="true"
                        className="absolute -bottom-32 left-1/3 size-72 rounded-full bg-bauhaus-yellow/20"
                    />
                    <AirplaneWatermark className="pointer-events-none absolute top-6 right-6 hidden size-36 rotate-45 text-white opacity-[0.09] sm:block" />
                    <div className="relative flex items-start gap-4">
                        <span
                            aria-hidden="true"
                            className="hidden size-16 shrink-0 items-center justify-center rounded-2xl bg-white/15 text-xl font-bold backdrop-blur sm:flex"
                        >
                            {provider.name
                                .split(' ')
                                .map((part) => part[0])
                                .slice(0, 2)
                                .join('')
                                .toUpperCase()}
                        </span>
                        <div className="flex min-w-0 flex-col gap-2">
                            <Badge className="w-fit border-transparent bg-white/15 text-white hover:bg-white/20">
                                {provider.typeLabel}
                            </Badge>
                            <h1 className="text-3xl font-semibold tracking-tight text-balance sm:text-4xl">
                                {provider.name}
                            </h1>
                            {reviewSummary.average !== null ? (
                                <div className="flex flex-wrap items-center gap-2 text-sm text-blue-100">
                                    <ReviewStars
                                        rating={Math.round(
                                            reviewSummary.average,
                                        )}
                                    />
                                    <span>
                                        {reviewSummary.average.toFixed(1)} ·{' '}
                                        {reviewSummary.count}{' '}
                                        {reviewSummary.count === 1
                                            ? 'review'
                                            : 'reviews'}
                                    </span>
                                </div>
                            ) : null}
                            <p className="max-w-3xl text-pretty text-blue-100">
                                {provider.description}
                            </p>
                        </div>
                    </div>
                    <ul className="relative flex flex-wrap gap-2 text-sm">
                        <li className="flex items-center gap-1.5 rounded-full bg-white/10 px-3 py-1.5">
                            <MapPin aria-hidden="true" className="size-4" />
                            {provider.location}
                        </li>
                        <li className="flex items-center gap-1.5 rounded-full bg-white/10 px-3 py-1.5">
                            <Clock3 aria-hidden="true" className="size-4" />
                            {provider.hours}
                        </li>
                        <li className="flex items-center gap-1.5 rounded-full bg-white/10 px-3 py-1.5">
                            <Globe2 aria-hidden="true" className="size-4" />
                            {provider.destinations.join(', ')}
                        </li>
                        <li className="flex items-center gap-1.5 rounded-full bg-white/10 px-3 py-1.5">
                            <Languages aria-hidden="true" className="size-4" />
                            {provider.languages.join(', ')}
                        </li>
                    </ul>
                    <p className="relative max-w-3xl rounded-2xl border border-white/20 bg-white/10 px-4 py-3 text-sm text-pretty text-blue-50 backdrop-blur">
                        This provider passed the platform application review.
                        That review checks the submitted business details — it
                        is not an official endorsement, and visa decisions rest
                        with the relevant authority.
                    </p>
                </header>

                <section
                    aria-labelledby="provider-services"
                    className="flex flex-col gap-4"
                >
                    <PageHeader
                        title="Services"
                        description="Published listings from this provider."
                    />
                    {services.length > 0 ? (
                        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                            {services.map((service) => (
                                <ServiceCard
                                    key={service.id}
                                    service={service}
                                />
                            ))}
                        </div>
                    ) : (
                        <EmptyState
                            title="No published services yet"
                            description="This provider has not published a service listing yet."
                        />
                    )}
                </section>

                <section
                    aria-labelledby="provider-reviews"
                    className="flex flex-col gap-4"
                >
                    <PageHeader
                        title="Reviews"
                        description="Only customers with a completed transaction can leave a review. Verified means the platform confirmed the underlying order or appointment."
                    />
                    {reviews.length > 0 ? (
                        <Card className="py-0">
                            <CardContent className="px-5 py-2">
                                {reviews.map((review) => (
                                    <ReviewCard
                                        key={review.id}
                                        review={review}
                                    />
                                ))}
                            </CardContent>
                        </Card>
                    ) : (
                        <EmptyState
                            title="No reviews yet"
                            description="This provider has not received any published reviews."
                        />
                    )}
                </section>

                <section
                    id="consultations"
                    aria-labelledby="provider-consultations"
                    className="flex scroll-mt-24 flex-col gap-4"
                >                    <PageHeader
                        title="Consultations"
                        description="Book a free or paid consultation. Paid consultations are only confirmed after successful payment."
                    />
                    {consultations.length > 0 ? (
                        <div className="grid gap-4 md:grid-cols-2">
                            {consultations.map((consultation) => (
                                <Card key={consultation.id} className="py-0">
                                    <CardHeader className="gap-2 px-5 pt-5 pb-2">
                                        <div className="flex items-center justify-between gap-2">
                                            <CardTitle className="text-base text-pretty">
                                                {consultation.title}
                                            </CardTitle>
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
                                        <CardDescription className="text-pretty">
                                            {consultation.description}
                                        </CardDescription>
                                    </CardHeader>
                                    <CardContent className="flex flex-col gap-3 px-5 pb-5">
                                        <p className="text-sm text-muted-foreground">
                                            {consultation.durationMinutes}{' '}
                                            minutes ·{' '}
                                            {consultation.format.replace(
                                                '_',
                                                ' ',
                                            )}{' '}
                                            · {consultation.timezone}
                                        </p>
                                        <div className="flex items-center justify-between gap-3">
                                            <p className="font-semibold">
                                                {consultation.isFree
                                                    ? 'Free'
                                                    : formatMoney(
                                                          consultation.price ??
                                                              0,
                                                          consultation.currency,
                                                      )}
                                            </p>
                                            <Button size="sm" asChild>
                                                <Link
                                                    href={`/customer/appointments/book/${consultation.id}`}
                                                >
                                                    Choose a time
                                                </Link>
                                            </Button>
                                        </div>
                                    </CardContent>
                                </Card>
                            ))}
                        </div>
                    ) : (
                        <EmptyState
                            title="No consultations available"
                            description="This provider has not published a consultation type yet."
                        />
                    )}
                </section>
            </div>
        </>
    );
}
