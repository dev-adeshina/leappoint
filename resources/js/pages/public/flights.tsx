import { Form, Head, Link, usePage } from '@inertiajs/react';
import { BedDouble, Plane } from 'lucide-react';
import { useState } from 'react';
import { AirplaneWatermark } from '@/components/marketplace/airplane-watermark';
import { EmptyState } from '@/components/marketplace/empty-state';
import { PageHeader } from '@/components/marketplace/page-header';
import { StatusBadge } from '@/components/marketplace/status-badge';
import { Button } from '@/components/ui/button';
import {
    Card,
    CardContent,
    CardDescription,
    CardFooter,
    CardHeader,
    CardTitle,
} from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Skeleton } from '@/components/ui/skeleton';
import { formatMoney } from '@/types/marketplace';
import type { FlightOfferResult, FlightSlice } from '@/types/marketplace';

interface FlightFilters {
    origin: string;
    destination: string;
    departureDate: string;
    returnDate: string;
    passengers: number;
    cabinClass: string;
    nonStopOnly: boolean;
    maxPrice: string;
    airline: string;
}

const fieldClasses =
    'h-11 rounded-xl border-0 bg-muted px-3 text-sm shadow-none focus-visible:ring-primary/30 uppercase placeholder:normal-case';
const selectClasses =
    'h-11 w-full rounded-xl border-0 border-input bg-muted px-3 text-sm outline-none focus-visible:ring-[3px] focus-visible:ring-primary/30';

const cabinLabels: Record<string, string> = {
    economy: 'Economy',
    premium_economy: 'Premium economy',
    business: 'Business',
    first: 'First',
};

function formatTime(iso: string | null): string {
    if (!iso) {
        return '—';
    }

    const date = new Date(iso);

    return Number.isNaN(date.getTime())
        ? '—'
        : date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
}

function formatDay(iso: string | null): string {
    if (!iso) {
        return '';
    }

    const date = new Date(iso);

    return Number.isNaN(date.getTime())
        ? ''
        : date.toLocaleDateString([], {
              weekday: 'short',
              day: 'numeric',
              month: 'short',
          });
}

function stopsLabel(slice: FlightSlice): string {
    if (slice.stops === 0) {
        return 'Non-stop';
    }

    const via = slice.segments[0]?.destination_code;

    return slice.stops === 1
        ? `1 stop${via ? ` via ${via}` : ''}`
        : `${slice.stops} stops`;
}

export default function Flights({
    offers,
    offerRequestId,
    searched,
    error,
    preview,
    filters,
    bookingBasePath = '/customer/flights/book',
}: {
    offers: FlightOfferResult[] | null;
    offerRequestId: string | null;
    searched: boolean;
    error: string | null;
    preview: boolean;
    filters: FlightFilters;
    bookingBasePath?: string;
}) {
    const [tripType, setTripType] = useState<'round' | 'oneway'>(
        filters.returnDate ? 'round' : 'oneway',
    );
    const bookingError = (
        usePage().props.errors as { booking?: string } | undefined
    )?.booking;
    const auth = (usePage().props.auth as { user?: unknown } | undefined)?.user;

    return (
        <div className="relative">
            <Head title="Flights" />
            <AirplaneWatermark className="pointer-events-none absolute top-24 -right-16 size-96 rotate-45 text-foreground opacity-[0.05]" />
            <div className="relative mx-auto flex max-w-[1280px] flex-col gap-10 px-4 py-8 sm:px-6 lg:py-12">
                <section
                    className="flex flex-col gap-5"
                    aria-label="Flight search"
                >
                    <PageHeader
                        title="Flights"
                        description="Search flights and book directly, or ask a provider to arrange a booking for you."
                    />

                    <Form
                        method="get"
                        action="/flights"
                        className="rounded-2xl border bg-card p-4 shadow-lg sm:p-5"
                    >
                        {({ processing, errors }) => (
                            <>
                                <div className="flex flex-wrap items-center justify-between gap-3">
                                    <div
                                        role="group"
                                        aria-label="Trip type"
                                        className="inline-flex rounded-full bg-muted p-1"
                                    >
                                        {(
                                            [
                                                ['round', 'Round trip'],
                                                ['oneway', 'One way'],
                                            ] as const
                                        ).map(([value, label]) => (
                                            <button
                                                key={value}
                                                type="button"
                                                aria-pressed={
                                                    tripType === value
                                                }
                                                onClick={() =>
                                                    setTripType(value)
                                                }
                                                className={
                                                    tripType === value
                                                        ? 'rounded-full bg-[#1C1B17] px-3.5 py-1.5 text-sm font-medium text-white shadow-sm transition-colors'
                                                        : 'rounded-full px-3.5 py-1.5 text-sm font-medium text-muted-foreground transition-colors hover:text-foreground'
                                                }
                                            >
                                                {label}
                                            </button>
                                        ))}
                                    </div>
                                    <span className="text-xs text-muted-foreground">
                                        Powered by Duffel
                                    </span>
                                </div>

                                <div className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-[1fr_1fr_1fr_1fr_1fr_auto]">
                                    <div className="flex flex-col gap-1.5">
                                        <Label
                                            htmlFor="flight-from"
                                            className="text-[11px] font-semibold tracking-widest text-muted-foreground uppercase"
                                        >
                                            From (IATA)
                                        </Label>
                                        <Input
                                            id="flight-from"
                                            name="origin"
                                            required
                                            maxLength={3}
                                            placeholder="LHR"
                                            defaultValue={filters.origin}
                                            className={fieldClasses}
                                            aria-invalid={Boolean(
                                                errors.origin,
                                            )}
                                        />
                                        {errors.origin ? (
                                            <p
                                                role="alert"
                                                className="text-sm font-medium text-red-600"
                                            >
                                                {errors.origin}
                                            </p>
                                        ) : null}
                                    </div>
                                    <div className="flex flex-col gap-1.5">
                                        <Label
                                            htmlFor="flight-to"
                                            className="text-[11px] font-semibold tracking-widest text-muted-foreground uppercase"
                                        >
                                            To (IATA)
                                        </Label>
                                        <Input
                                            id="flight-to"
                                            name="destination"
                                            required
                                            maxLength={3}
                                            placeholder="JFK"
                                            defaultValue={filters.destination}
                                            className={fieldClasses}
                                            aria-invalid={Boolean(
                                                errors.destination,
                                            )}
                                        />
                                        {errors.destination ? (
                                            <p
                                                role="alert"
                                                className="text-sm font-medium text-red-600"
                                            >
                                                {errors.destination}
                                            </p>
                                        ) : null}
                                    </div>
                                    <div className="flex flex-col gap-1.5">
                                        <Label
                                            htmlFor="flight-departure"
                                            className="text-[11px] font-semibold tracking-widest text-muted-foreground uppercase"
                                        >
                                            Departure
                                        </Label>
                                        <Input
                                            id="flight-departure"
                                            name="departureDate"
                                            type="date"
                                            required
                                            defaultValue={filters.departureDate}
                                            className={fieldClasses}
                                            aria-invalid={Boolean(
                                                errors.departureDate,
                                            )}
                                        />
                                        {errors.departureDate ? (
                                            <p
                                                role="alert"
                                                className="text-sm font-medium text-red-600"
                                            >
                                                {errors.departureDate}
                                            </p>
                                        ) : null}
                                    </div>
                                    {tripType === 'round' ? (
                                        <div className="flex flex-col gap-1.5">
                                            <Label
                                                htmlFor="flight-return"
                                                className="text-[11px] font-semibold tracking-widest text-muted-foreground uppercase"
                                            >
                                                Return
                                            </Label>
                                            <Input
                                                id="flight-return"
                                                name="returnDate"
                                                type="date"
                                                defaultValue={
                                                    filters.returnDate
                                                }
                                                className={fieldClasses}
                                                aria-invalid={Boolean(
                                                    errors.returnDate,
                                                )}
                                            />
                                            {errors.returnDate ? (
                                                <p
                                                    role="alert"
                                                    className="text-sm font-medium text-red-600"
                                                >
                                                    {errors.returnDate}
                                                </p>
                                            ) : null}
                                        </div>
                                    ) : null}
                                    <div className="flex flex-col gap-1.5">
                                        <Label
                                            htmlFor="flight-travellers"
                                            className="text-[11px] font-semibold tracking-widest text-muted-foreground uppercase"
                                        >
                                            Travellers
                                        </Label>
                                        <select
                                            id="flight-travellers"
                                            name="passengers"
                                            defaultValue={filters.passengers}
                                            className={selectClasses}
                                        >
                                            {[1, 2, 3, 4, 5, 6, 7, 8, 9].map(
                                                (count) => (
                                                    <option
                                                        key={count}
                                                        value={count}
                                                    >
                                                        {count}{' '}
                                                        {count === 1
                                                            ? 'traveller'
                                                            : 'travellers'}
                                                    </option>
                                                ),
                                            )}
                                        </select>
                                    </div>
                                    <div className="flex flex-col gap-1.5">
                                        <Label
                                            htmlFor="flight-cabin"
                                            className="text-[11px] font-semibold tracking-widest text-muted-foreground uppercase"
                                        >
                                            Cabin
                                        </Label>
                                        <select
                                            id="flight-cabin"
                                            name="cabinClass"
                                            defaultValue={filters.cabinClass}
                                            className={selectClasses}
                                        >
                                            {Object.entries(cabinLabels).map(
                                                ([value, label]) => (
                                                    <option
                                                        key={value}
                                                        value={value}
                                                    >
                                                        {label}
                                                    </option>
                                                ),
                                            )}
                                        </select>
                                    </div>
                                    <Button
                                        type="submit"
                                        disabled={processing}
                                        className="h-11 shrink-0 self-end bg-bauhaus-red px-6 text-white shadow-[3px_3px_0_0_var(--ink)] hover:bg-[#BC2E1F]"
                                    >
                                        <Plane aria-hidden="true" />
                                        {processing
                                            ? 'Searching…'
                                            : 'Search flights'}
                                    </Button>
                                </div>
                                <div className="mt-3 flex flex-wrap items-end gap-4">
                                    <label className="flex h-11 items-center gap-2.5 text-sm">
                                        <input
                                            type="checkbox"
                                            name="nonStopOnly"
                                            value="1"
                                            defaultChecked={filters.nonStopOnly}
                                            className="size-4 rounded accent-primary"
                                        />
                                        Non-stop only
                                    </label>
                                    <div className="flex flex-col gap-1.5">
                                        <Label
                                            htmlFor="flight-max-price"
                                            className="text-[11px] font-semibold tracking-widest text-muted-foreground uppercase"
                                        >
                                            Max price
                                        </Label>
                                        <Input
                                            id="flight-max-price"
                                            name="maxPrice"
                                            type="number"
                                            min="0"
                                            step="0.01"
                                            placeholder="Any"
                                            defaultValue={filters.maxPrice}
                                            className={fieldClasses}
                                        />
                                    </div>
                                    <div className="flex flex-col gap-1.5">
                                        <Label
                                            htmlFor="flight-airline"
                                            className="text-[11px] font-semibold tracking-widest text-muted-foreground uppercase"
                                        >
                                            Airline
                                        </Label>
                                        <Input
                                            id="flight-airline"
                                            name="airline"
                                            placeholder="Any airline"
                                            defaultValue={filters.airline}
                                            className={fieldClasses}
                                        />
                                    </div>
                                    <span className="pb-2 text-xs text-muted-foreground">
                                        Results are shown cheapest first.
                                    </span>
                                </div>
                            </>
                        )}
                    </Form>

                    {error || bookingError ? (
                        <p
                            role="alert"
                            className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm font-medium text-red-700 dark:border-red-900 dark:bg-red-950 dark:text-red-300"
                        >
                            {error ?? bookingError}
                        </p>
                    ) : null}

                    {searched && offers === null ? (
                        <div className="flex flex-col gap-3" aria-live="polite">
                            <p className="sr-only">Searching flights…</p>
                            <Skeleton className="h-36 w-full rounded-2xl" />
                            <Skeleton className="h-36 w-full rounded-2xl" />
                        </div>
                    ) : searched && offers !== null ? (
                        <div
                            className="flex min-w-0 flex-col gap-3"
                            aria-live="polite"
                        >
                            <div className="flex flex-wrap items-center gap-2">
                                <p className="text-sm text-muted-foreground">
                                    {offers.length}{' '}
                                    {offers.length === 1 ? 'flight' : 'flights'}{' '}
                                    · {filters.origin} → {filters.destination}
                                    {filters.returnDate
                                        ? ` · return ${filters.returnDate}`
                                        : ''}
                                </p>
                                {preview ? (
                                    <StatusBadge
                                        status="pending"
                                        label="Preview fares"
                                    />
                                ) : null}
                            </div>

                            {offers.length > 0 ? (
                                offers.map((offer) => (
                                    <Card
                                        key={offer.id}
                                        className="py-0 transition-shadow hover:shadow-md"
                                    >
                                        <div className="flex flex-col gap-4 px-5 py-4 lg:flex-row lg:items-center">
                                            <div className="min-w-0 flex-1">
                                                <div className="mb-3 flex flex-wrap items-center gap-2">
                                                    <span className="flex size-8 items-center justify-center rounded-lg bg-primary/10 text-primary">
                                                        <Plane
                                                            aria-hidden="true"
                                                            className="size-4 rotate-45"
                                                        />
                                                    </span>
                                                    <p className="text-sm font-semibold">
                                                        {offer.owner_name ??
                                                            'Airline'}
                                                    </p>
                                                    <span className="text-xs text-muted-foreground">
                                                        {cabinLabels[
                                                            filters.cabinClass
                                                        ] ?? filters.cabinClass}
                                                    </span>
                                                </div>
                                                <div className="flex flex-col gap-3">
                                                    {offer.slices.map(
                                                        (slice, index) => (
                                                            <div
                                                                key={index}
                                                                className="flex flex-wrap items-baseline gap-x-4 gap-y-1"
                                                            >
                                                                <p className="text-lg font-bold tracking-tight">
                                                                    {slice.origin_code ??
                                                                        '—'}{' '}
                                                                    {formatTime(
                                                                        slice.departing_at,
                                                                    )}
                                                                </p>
                                                                <p className="text-sm text-muted-foreground">
                                                                    {slice.duration_label
                                                                        ? `${slice.duration_label} · `
                                                                        : ''}
                                                                    {stopsLabel(
                                                                        slice,
                                                                    )}
                                                                    {slice.segments
                                                                        .map(
                                                                            (
                                                                                segment,
                                                                            ) =>
                                                                                segment.flight_number,
                                                                        )
                                                                        .filter(
                                                                            Boolean,
                                                                        )
                                                                        .join(
                                                                            ' · ',
                                                                        )
                                                                        ? ` · ${slice.segments
                                                                              .map(
                                                                                  (
                                                                                      segment,
                                                                                  ) =>
                                                                                      segment.flight_number,
                                                                              )
                                                                              .filter(
                                                                                  Boolean,
                                                                              )
                                                                              .join(
                                                                                  ' · ',
                                                                              )}`
                                                                        : ''}
                                                                </p>
                                                                <p className="text-lg font-bold tracking-tight">
                                                                    {formatTime(
                                                                        slice.arriving_at,
                                                                    )}{' '}
                                                                    {slice.destination_code ??
                                                                        '—'}
                                                                </p>
                                                                <p className="w-full text-xs text-muted-foreground">
                                                                    {
                                                                        slice.origin_name
                                                                    }{' '}
                                                                    →{' '}
                                                                    {
                                                                        slice.destination_name
                                                                    }
                                                                    {slice.departing_at
                                                                        ? ` · ${formatDay(slice.departing_at)}`
                                                                        : ''}
                                                                </p>
                                                            </div>
                                                        ),
                                                    )}
                                                </div>
                                            </div>
                                            <div className="flex items-center justify-between gap-3 border-t pt-3 lg:w-44 lg:flex-col lg:items-stretch lg:border-t-0 lg:border-l lg:pt-0 lg:pl-5">
                                                <div className="lg:text-right">
                                                    <p className="text-xl font-bold">
                                                        {offer.total_amount !==
                                                        null
                                                            ? formatMoney(
                                                                  Number(
                                                                      offer.total_amount,
                                                                  ),
                                                                  offer.total_currency ??
                                                                      'GBP',
                                                              )
                                                            : '—'}
                                                    </p>
                                                    <p className="text-xs text-muted-foreground">
                                                        total · fare confirmed
                                                        at booking
                                                    </p>
                                                </div>
                                                <Button asChild>
                                                    <Link
                                                        href={
                                                            auth
                                                                ? `${bookingBasePath}/${offer.id}${offerRequestId ? `?offerRequestId=${encodeURIComponent(offerRequestId)}` : ''}`
                                                                : '/customer/login'
                                                        }
                                                    >
                                                        {auth
                                                            ? 'Book this flight'
                                                            : 'Log in to book'}
                                                    </Link>
                                                </Button>
                                            </div>
                                        </div>
                                    </Card>
                                ))
                            ) : (
                                <EmptyState
                                    icon={Plane}
                                    title="No flights found for this search"
                                    description="Try different dates or nearby airport codes (for example a city code such as NYC or LON)."
                                />
                            )}
                            <p className="text-xs text-pretty text-muted-foreground">
                                Fares change quickly and offers expire — the
                                fare is re-checked when you book, before any
                                payment is taken.
                            </p>
                        </div>
                    ) : (
                        <EmptyState
                            icon={Plane}
                            title="Search to see flights"
                            description="Enter airport codes and dates above — for example LHR to JFK. Airport codes are three letters."
                        />
                    )}
                </section>

                <section
                    id="hotels"
                    aria-labelledby="hotels-heading"
                    className="scroll-mt-24"
                >
                    <span id="hotels-heading">
                        <PageHeader
                            title="Hotels"
                            description="Hotel search and booking is reserved for a later phase."
                        />
                    </span>
                    <Card className="mt-4 overflow-hidden py-0">
                        <div aria-hidden="true" className="flex h-2">
                            <span className="flex-1 bg-bauhaus-red" />
                            <span className="flex-1 bg-bauhaus-yellow" />
                            <span className="flex-1 bg-bauhaus-blue" />
                        </div>
                        <CardHeader className="px-5 pt-5 pb-2">
                            <BedDouble
                                aria-hidden="true"
                                className="size-6 text-primary"
                            />
                            <CardTitle className="pt-1">
                                Coming in a later phase
                            </CardTitle>
                            <CardDescription className="text-pretty">
                                A hotel provider has not been selected yet, so
                                there are no live hotels, prices or availability
                                to show. This entry point will become the hotel
                                search once an integration and its
                                payment/confirmation process are confirmed.
                            </CardDescription>
                        </CardHeader>
                        <CardFooter className="px-5 pb-5">
                            <Button variant="outline" asChild>
                                <Link href="/services">
                                    Browse travel services meanwhile
                                </Link>
                            </Button>
                        </CardFooter>
                    </Card>
                </section>

                <Card className="py-0">
                    <CardContent className="px-5 py-4">
                        <p className="text-sm text-pretty text-muted-foreground">
                            Prefer help arranging travel? A provider can search
                            and book on your behalf using the same tools, and
                            the booking will appear in both your account and
                            theirs. Provider-assisted booking opens in the next
                            step.
                        </p>
                    </CardContent>
                </Card>
            </div>
        </div>
    );
}
