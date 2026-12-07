import { Form, Head, Link, usePage } from '@inertiajs/react';
import {
    Armchair,
    ArrowLeftRight,
    BedDouble,
    Building2,
    CalendarDays,
    ChevronDown,
    CircleDollarSign,
    Info,
    Plane,
    PlaneLanding,
    PlaneTakeoff,
    Users,
} from 'lucide-react';
import { useState } from 'react';
import { AirplaneWatermark } from '@/components/marketplace/airplane-watermark';
import { AirportInput } from '@/components/marketplace/airport-input';
import { EmptyState } from '@/components/marketplace/empty-state';
import { PageHeader } from '@/components/marketplace/page-header';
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
import { cn } from '@/lib/utils';
import { formatMoney } from '@/types/marketplace';
import type {
    FlightOfferResult,
    FlightPlace,
    FlightSlice,
} from '@/types/marketplace';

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
    'h-9 rounded-xl border border-input bg-background text-[13px] font-body shadow-none focus-visible:border-foreground/40 focus-visible:ring-[3px] focus-visible:ring-ring/20';
// Place pickers show full labels ("Accra, Ghana - Kotoka Airport (ACC)").
const placeFieldClasses =
    'h-9 rounded-xl border border-input bg-background text-[13px] font-body shadow-none focus-visible:border-foreground/40 focus-visible:ring-[3px] focus-visible:ring-ring/20';
const selectClasses =
    'h-9 w-full appearance-none rounded-xl border border-input bg-background ps-10 pe-10 text-[13px] font-body shadow-none outline-none focus-visible:border-foreground/40 focus-visible:ring-[3px] focus-visible:ring-ring/20';
const labelClasses =
    'font-display text-[13px] leading-5 font-medium text-foreground';

function syntheticPlace(code: string): FlightPlace {
    return {
        type: 'airport',
        code,
        name: code,
        city: null,
        country: null,
        country_code: null,
        label: code,
    };
}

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
    filters,
    originPlace = null,
    destinationPlace = null,
    bookingBasePath = '/customer/flights/book',
}: {
    offers: FlightOfferResult[] | null;
    offerRequestId: string | null;
    searched: boolean;
    error: string | null;
    filters: FlightFilters;
    originPlace?: FlightPlace | null;
    destinationPlace?: FlightPlace | null;
    bookingBasePath?: string;
}) {
    const [tripType, setTripType] = useState<'round' | 'oneway'>(
        filters.returnDate ? 'round' : 'oneway',
    );
    const bookingError = (
        usePage().props.errors as { booking?: string } | undefined
    )?.booking;
    const auth = (usePage().props.auth as { user?: unknown } | undefined)?.user;
    // Codes currently chosen in the From/To pickers (null until a place
    // is picked or a 3-letter code is typed).
    const [originCode, setOriginCode] = useState<string | null>(
        originPlace?.code ??
            (/^[A-Za-z]{3}$/.test(filters.origin)
                ? filters.origin.toUpperCase()
                : null),
    );
    const [destinationCode, setDestinationCode] = useState<string | null>(
        destinationPlace?.code ??
            (/^[A-Za-z]{3}$/.test(filters.destination)
                ? filters.destination.toUpperCase()
                : null),
    );
    // Full selected places, so From/To can be swapped in one tap.
    const [selectedOrigin, setSelectedOrigin] = useState<FlightPlace | null>(
        () =>
            originPlace ??
            (originCode ? syntheticPlace(originCode) : null),
    );
    const [selectedDestination, setSelectedDestination] =
        useState<FlightPlace | null>(
            () =>
                destinationPlace ??
                (destinationCode ? syntheticPlace(destinationCode) : null),
        );
    const [swapKey, setSwapKey] = useState(0);

    const swapPlaces = () => {
        setSelectedOrigin(selectedDestination);
        setSelectedDestination(selectedOrigin);
        setOriginCode(destinationCode);
        setDestinationCode(originCode);
        setSwapKey((key) => key + 1);
    };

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
                        className="rounded-3xl border border-border bg-card p-5 shadow-none sm:p-6"
                    >
                        {({ processing, errors }) => (
                            <>
                                <div className="flex flex-wrap items-center justify-between gap-3">
                                    <div
                                        role="group"
                                        aria-label="Trip type"
                                        className="inline-flex rounded-full border border-border bg-muted p-1"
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
                                                        ? 'rounded-full bg-foreground px-4 py-1.5 font-display text-[13px] font-medium text-background shadow-sm transition-colors'
                                                        : 'rounded-full px-4 py-1.5 font-display text-[13px] font-medium text-muted-foreground transition-colors hover:text-foreground'
                                                }
                                            >
                                                {label}
                                            </button>
                                        ))}
                                    </div>
                                    <span className="hidden items-center gap-1.5 font-body text-xs font-light text-muted-foreground sm:flex">
                                        <Plane
                                            aria-hidden="true"
                                            className="size-3.5"
                                        />
                                        Powered by Duffel
                                    </span>
                                </div>

                                <div className="mt-5 grid gap-4 sm:grid-cols-2 lg:grid-cols-12">
                                    <div className="relative flex flex-col gap-4 sm:col-span-2 sm:flex-row sm:gap-3 lg:col-span-8">
                                        <div className="min-w-0 flex-1">
                                            <AirportInput
                                                key={`from-${swapKey}`}
                                                id="flight-from"
                                                name="origin"
                                                label="From"
                                                placeholder="City, country or airport — e.g. Accra, Ghana"
                                                defaultCode={
                                                    selectedOrigin?.code ?? ''
                                                }
                                                defaultPlace={selectedOrigin}
                                                error={errors.origin}
                                                className={placeFieldClasses}
                                                icon={PlaneTakeoff}
                                                onCodeChange={setOriginCode}
                                                onPlaceChange={
                                                    setSelectedOrigin
                                                }
                                            />
                                        </div>
                                        <button
                                            type="button"
                                            onClick={swapPlaces}
                                            aria-label="Swap From and To"
                                            title="Swap From and To"
                                            className="z-20 flex size-9 shrink-0 items-center justify-center self-center rounded-full border border-border bg-card text-muted-foreground shadow-sm transition-colors hover:text-foreground sm:absolute sm:top-[26px] sm:left-1/2 sm:-translate-x-1/2"
                                        >
                                            <ArrowLeftRight
                                                aria-hidden="true"
                                                className="size-4 rotate-90 sm:rotate-0"
                                            />
                                        </button>
                                        <div className="min-w-0 flex-1">
                                            <AirportInput
                                                key={`to-${swapKey}`}
                                                id="flight-to"
                                                name="destination"
                                                label="To"
                                                placeholder="City, country or airport — e.g. Luxembourg"
                                                defaultCode={
                                                    selectedDestination?.code ??
                                                    ''
                                                }
                                                defaultPlace={
                                                    selectedDestination
                                                }
                                                error={errors.destination}
                                                className={placeFieldClasses}
                                                icon={PlaneLanding}
                                                onCodeChange={setDestinationCode}
                                                onPlaceChange={
                                                    setSelectedDestination
                                                }
                                            />
                                        </div>
                                    </div>
                                    <div className="flex flex-col gap-1.5 sm:col-span-1 lg:col-span-2">
                                        <Label
                                            htmlFor="flight-departure"
                                            className={labelClasses}
                                        >
                                            Departure
                                        </Label>
                                        <div className="relative">
                                            <CalendarDays
                                                aria-hidden="true"
                                                className="pointer-events-none absolute top-1/2 left-3.5 size-4 -translate-y-1/2 text-muted-foreground"
                                            />
                                            <Input
                                                id="flight-departure"
                                                name="departureDate"
                                                type="date"
                                                required
                                                defaultValue={
                                                    filters.departureDate
                                                }
                                                className={cn(
                                                    fieldClasses,
                                                    'ps-10',
                                                )}
                                                aria-invalid={Boolean(
                                                    errors.departureDate,
                                                )}
                                            />
                                        </div>
                                        {errors.departureDate ? (
                                            <p
                                                role="alert"
                                                className="font-body text-[13px] leading-5 font-light text-red-600"
                                            >
                                                {errors.departureDate}
                                            </p>
                                        ) : null}
                                    </div>
                                    <div
                                        className={cn(
                                            'flex flex-col gap-1.5 sm:col-span-1 lg:col-span-2',
                                            tripType === 'oneway' &&
                                                'opacity-60',
                                        )}
                                    >
                                        <Label
                                            htmlFor="flight-return"
                                            className={labelClasses}
                                        >
                                            Return
                                        </Label>
                                        <div className="relative">
                                            <CalendarDays
                                                aria-hidden="true"
                                                className="pointer-events-none absolute top-1/2 left-3.5 size-4 -translate-y-1/2 text-muted-foreground"
                                            />
                                            <Input
                                                id="flight-return"
                                                name="returnDate"
                                                type="date"
                                                disabled={
                                                    tripType === 'oneway'
                                                }
                                                required={
                                                    tripType === 'round'
                                                }
                                                defaultValue={
                                                    filters.returnDate
                                                }
                                                className={cn(
                                                    fieldClasses,
                                                    'ps-10',
                                                )}
                                                aria-invalid={Boolean(
                                                    errors.returnDate,
                                                )}
                                            />
                                        </div>
                                        {errors.returnDate ? (
                                            <p
                                                role="alert"
                                                className="font-body text-[13px] leading-5 font-light text-red-600"
                                            >
                                                {errors.returnDate}
                                            </p>
                                        ) : null}
                                    </div>
                                </div>

                                <div className="mt-4 flex flex-wrap items-end gap-3">
                                    <div className="flex w-full flex-col gap-1.5 sm:w-44">
                                        <Label
                                            htmlFor="flight-travellers"
                                            className={labelClasses}
                                        >
                                            Travellers
                                        </Label>
                                        <div className="relative">
                                            <Users
                                                aria-hidden="true"
                                                className="pointer-events-none absolute top-1/2 left-3.5 size-4 -translate-y-1/2 text-muted-foreground"
                                            />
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
                                            <ChevronDown
                                                aria-hidden="true"
                                                className="pointer-events-none absolute top-1/2 right-3.5 size-4 -translate-y-1/2 text-muted-foreground"
                                            />
                                        </div>
                                    </div>
                                    <div className="flex w-full flex-col gap-1.5 sm:w-48">
                                        <Label
                                            htmlFor="flight-cabin"
                                            className={labelClasses}
                                        >
                                            Cabin
                                        </Label>
                                        <div className="relative">
                                            <Armchair
                                                aria-hidden="true"
                                                className="pointer-events-none absolute top-1/2 left-3.5 size-4 -translate-y-1/2 text-muted-foreground"
                                            />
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
                                            <ChevronDown
                                                aria-hidden="true"
                                                className="pointer-events-none absolute top-1/2 right-3.5 size-4 -translate-y-1/2 text-muted-foreground"
                                            />
                                        </div>
                                    </div>

                                    <div className="flex w-full flex-col gap-1.5 sm:w-40">
                                        <Label
                                            htmlFor="flight-max-price"
                                            className={labelClasses}
                                        >
                                            Max price
                                        </Label>
                                        <div className="relative">
                                            <CircleDollarSign
                                                aria-hidden="true"
                                                className="pointer-events-none absolute top-1/2 left-3.5 size-4 -translate-y-1/2 text-muted-foreground"
                                            />
                                            <Input
                                                id="flight-max-price"
                                                name="maxPrice"
                                                type="number"
                                                min="0"
                                                step="0.01"
                                                placeholder="Any"
                                                defaultValue={filters.maxPrice}
                                                className={cn(
                                                    fieldClasses,
                                                    'ps-10',
                                                )}
                                            />
                                        </div>
                                    </div>
                                    <div className="flex min-w-44 flex-1 flex-col gap-1.5">
                                        <Label
                                            htmlFor="flight-airline"
                                            className={labelClasses}
                                        >
                                            Airline
                                        </Label>
                                        <div className="relative">
                                            <Building2
                                                aria-hidden="true"
                                                className="pointer-events-none absolute top-1/2 left-3.5 size-4 -translate-y-1/2 text-muted-foreground"
                                            />
                                            <Input
                                                id="flight-airline"
                                                name="airline"
                                                placeholder="Any airline"
                                                defaultValue={filters.airline}
                                                className={cn(
                                                    fieldClasses,
                                                    'w-full ps-10',
                                                )}
                                            />
                                        </div>
                                    </div>
                                    <div className="flex flex-col gap-1.5">
                                        <span className={labelClasses}>
                                            Stops
                                        </span>
                                        <label className="flex h-9 cursor-pointer items-center gap-2.5 rounded-xl border border-input bg-background px-3.5 font-body text-[13px] text-foreground transition-colors hover:border-foreground/30">
                                            <input
                                                type="checkbox"
                                                name="nonStopOnly"
                                                value="1"
                                                defaultChecked={
                                                    filters.nonStopOnly
                                                }
                                                className="size-4 shrink-0 accent-foreground"
                                            />
                                            Non-stop only
                                        </label>
                                    </div>
                                    <Button
                                        type="submit"
                                        disabled={
                                            processing ||
                                            !originCode ||
                                            !destinationCode
                                        }
                                        className="h-9 w-full shrink-0 px-6 font-display text-[13px] font-medium sm:ml-auto sm:w-auto sm:min-w-44"
                                    >
                                        <Plane
                                            aria-hidden="true"
                                            className="size-4"
                                        />
                                        {processing
                                            ? 'Searching…'
                                            : 'Search flights'}
                                    </Button>
                                </div>

                                <p
                                    aria-live="polite"
                                    className="mt-4 flex items-center gap-1.5 font-body text-[13px] leading-5 font-light text-muted-foreground"
                                >
                                    <Info
                                        aria-hidden="true"
                                        className="size-3.5 shrink-0"
                                    />
                                    {!originCode || !destinationCode
                                        ? 'Choose a From and To place to enable search — type a city, country, airport name or 3-letter code.'
                                        : 'Results are shown cheapest first.'}
                                </p>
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
                                    · {originPlace?.label ?? filters.origin} →{' '}
                                    {destinationPlace?.label ??
                                        filters.destination}
                                    {filters.returnDate
                                        ? ` · return ${filters.returnDate}`
                                        : ''}
                                </p>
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
                                    description="Try different dates, or search the destination by city or country name to consider nearby airports."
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
                            description="Type a city, country or airport name in From and To — for example Accra, Ghana to Luxembourg, Luxembourg — pick a date, and search."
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
                            description="Search and book hotels with the same secure Duffel checkout."
                        />
                    </span>
                    <Card className="mt-4 overflow-hidden py-0">
                        <CardHeader className="px-6 pt-6 pb-2">
                            <BedDouble
                                aria-hidden="true"
                                className="size-6 text-primary"
                            />
                            <CardTitle className="pt-1">
                                Search hotels
                            </CardTitle>
                            <CardDescription className="text-pretty">
                                Browse stays by destination and dates, compare
                                rooms and cancellation terms, and book with the
                                same Duffel card checkout as flights.
                            </CardDescription>
                        </CardHeader>
                        <CardFooter className="px-5 pb-5">
                            <Button variant="outline" asChild>
                                <Link href="/stays">Search hotels</Link>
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
                            theirs.
                        </p>
                    </CardContent>
                </Card>
            </div>
        </div>
    );
}
