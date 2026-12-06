import { Form, Head, Link, usePage } from '@inertiajs/react';
import { BedDouble, Search } from 'lucide-react';
import { EmptyState } from '@/components/marketplace/empty-state';
import { PageHeader } from '@/components/marketplace/page-header';
import { StatusBadge } from '@/components/marketplace/status-badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Skeleton } from '@/components/ui/skeleton';
import { formatMoney } from '@/types/marketplace';
import type { StaySearchResultItem } from '@/types/marketplace';

interface StayDestination {
    name: string;
    latitude: number;
    longitude: number;
    radius: number;
}

interface StayFilters {
    destination: string;
    checkInDate: string;
    checkOutDate: string;
    guests: number;
    rooms: number;
}

const fieldClasses =
    'h-11 rounded-xl border-0 bg-muted px-3 text-sm shadow-none focus-visible:ring-primary/30';
const selectClasses =
    'h-11 w-full rounded-xl border-0 border-input bg-muted px-3 text-sm outline-none focus-visible:ring-[3px] focus-visible:ring-primary/30';

export default function Stays({
    results,
    searched,
    error,
    filters,
    destinations,
    preview,
    formAction = '/stays',
    ratesBasePath = '/stays',
}: {
    results: StaySearchResultItem[] | null;
    searched: boolean;
    error: string | null;
    filters: StayFilters;
    destinations: StayDestination[];
    preview: boolean;
    bookingBasePath?: string;
    formAction?: string;
    ratesBasePath?: string;
}) {
    const bookingError = (
        usePage().props.errors as { booking?: string } | undefined
    )?.booking;

    return (
        <>
            <Head title="Hotels" />
            <div className="relative mx-auto flex max-w-[1280px] flex-col gap-10 px-4 py-8 sm:px-6 lg:py-12">
                <section
                    className="flex flex-col gap-5"
                    aria-label="Hotel search"
                >
                    <PageHeader
                        title="Hotels"
                        description="Search stays and book directly, or ask a provider to arrange a booking for you."
                    />

                    <Form
                        method="get"
                        action={formAction}
                        className="rounded-2xl border bg-card p-4 shadow-lg sm:p-5"
                    >
                        {({ processing, errors }) => (
                            <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-[1.4fr_1fr_1fr_1fr_1fr_auto]">
                                <div className="flex flex-col gap-1.5">
                                    <Label
                                        htmlFor="stay-destination"
                                        className="text-[11px] font-semibold tracking-widest text-muted-foreground uppercase"
                                    >
                                        Destination
                                    </Label>
                                    <select
                                        id="stay-destination"
                                        name="destination"
                                        required
                                        defaultValue={filters.destination}
                                        className={selectClasses}
                                    >
                                        <option value="" disabled>
                                            Choose a destination
                                        </option>
                                        {destinations.map((destination) => (
                                            <option
                                                key={destination.name}
                                                value={destination.name}
                                            >
                                                {destination.name}
                                            </option>
                                        ))}
                                    </select>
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
                                        htmlFor="stay-checkin"
                                        className="text-[11px] font-semibold tracking-widest text-muted-foreground uppercase"
                                    >
                                        Check in
                                    </Label>
                                    <Input
                                        id="stay-checkin"
                                        name="checkInDate"
                                        type="date"
                                        required
                                        defaultValue={filters.checkInDate}
                                        className={fieldClasses}
                                    />
                                    {errors.checkInDate ? (
                                        <p
                                            role="alert"
                                            className="text-sm font-medium text-red-600"
                                        >
                                            {errors.checkInDate}
                                        </p>
                                    ) : null}
                                </div>
                                <div className="flex flex-col gap-1.5">
                                    <Label
                                        htmlFor="stay-checkout"
                                        className="text-[11px] font-semibold tracking-widest text-muted-foreground uppercase"
                                    >
                                        Check out
                                    </Label>
                                    <Input
                                        id="stay-checkout"
                                        name="checkOutDate"
                                        type="date"
                                        required
                                        defaultValue={filters.checkOutDate}
                                        className={fieldClasses}
                                    />
                                    {errors.checkOutDate ? (
                                        <p
                                            role="alert"
                                            className="text-sm font-medium text-red-600"
                                        >
                                            {errors.checkOutDate}
                                        </p>
                                    ) : null}
                                </div>
                                <div className="flex flex-col gap-1.5">
                                    <Label
                                        htmlFor="stay-guests"
                                        className="text-[11px] font-semibold tracking-widest text-muted-foreground uppercase"
                                    >
                                        Guests
                                    </Label>
                                    <select
                                        id="stay-guests"
                                        name="guests"
                                        defaultValue={filters.guests}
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
                                                        ? 'guest'
                                                        : 'guests'}
                                                </option>
                                            ),
                                        )}
                                    </select>
                                </div>
                                <div className="flex flex-col gap-1.5">
                                    <Label
                                        htmlFor="stay-rooms"
                                        className="text-[11px] font-semibold tracking-widest text-muted-foreground uppercase"
                                    >
                                        Rooms
                                    </Label>
                                    <select
                                        id="stay-rooms"
                                        name="rooms"
                                        defaultValue={filters.rooms}
                                        className={selectClasses}
                                    >
                                        {[1, 2, 3, 4, 5].map((count) => (
                                            <option key={count} value={count}>
                                                {count}{' '}
                                                {count === 1 ? 'room' : 'rooms'}
                                            </option>
                                        ))}
                                    </select>
                                </div>
                                <Button
                                    type="submit"
                                    disabled={processing}
                                    className="h-11 shrink-0 self-end bg-bauhaus-red px-6 text-white shadow-[3px_3px_0_0_var(--ink)] hover:bg-[#BC2E1F]"
                                >
                                    <Search aria-hidden="true" />
                                    {processing
                                        ? 'Searching…'
                                        : 'Search hotels'}
                                </Button>
                            </div>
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

                    {searched && results === null ? (
                        <div className="flex flex-col gap-3" aria-live="polite">
                            <p className="sr-only">Searching hotels…</p>
                            <Skeleton className="h-36 w-full rounded-2xl" />
                            <Skeleton className="h-36 w-full rounded-2xl" />
                        </div>
                    ) : searched && results !== null ? (
                        <div className="flex flex-col gap-3" aria-live="polite">
                            <div className="flex flex-wrap items-center gap-2">
                                <p className="text-sm text-muted-foreground">
                                    {results.length}{' '}
                                    {results.length === 1 ? 'stay' : 'stays'} ·{' '}
                                    {filters.destination} ·{' '}
                                    {filters.checkInDate} →{' '}
                                    {filters.checkOutDate}
                                </p>
                                {preview ? (
                                    <StatusBadge
                                        status="pending"
                                        label="Preview fares"
                                    />
                                ) : null}
                            </div>

                            {results.length > 0 ? (
                                results.map((result) => (
                                    <Card
                                        key={result.id}
                                        className="py-0 transition-shadow hover:shadow-md"
                                    >
                                        <CardContent className="flex flex-col gap-4 px-5 py-4 lg:flex-row lg:items-center">
                                            {result.accommodation.images[0] ? (
                                                <img
                                                    src={
                                                        result.accommodation
                                                            .images[0]
                                                    }
                                                    alt={
                                                        result.accommodation
                                                            .name ?? ''
                                                    }
                                                    className="h-36 w-full rounded-lg object-cover lg:w-56"
                                                />
                                            ) : (
                                                <span className="flex h-36 w-full items-center justify-center rounded-lg bg-muted lg:w-56">
                                                    <BedDouble
                                                        aria-hidden="true"
                                                        className="size-8 text-muted-foreground"
                                                    />
                                                </span>
                                            )}
                                            <div className="min-w-0 flex-1">
                                                <p className="font-semibold text-pretty">
                                                    {result.accommodation.name}
                                                </p>
                                                {result.accommodation.rating ? (
                                                    <p className="text-xs text-muted-foreground">
                                                        {
                                                            result.accommodation
                                                                .rating
                                                        }
                                                        -star property
                                                    </p>
                                                ) : null}
                                                <p className="mt-1 text-sm text-muted-foreground">
                                                    {
                                                        result.accommodation
                                                            .address
                                                    }
                                                </p>
                                                {result.accommodation.amenities
                                                    .length > 0 ? (
                                                    <p className="mt-1 text-xs text-muted-foreground">
                                                        {result.accommodation.amenities.join(
                                                            ' · ',
                                                        )}
                                                    </p>
                                                ) : null}
                                            </div>
                                            <div className="flex items-center justify-between gap-3 border-t pt-3 lg:w-44 lg:flex-col lg:items-stretch lg:border-t-0 lg:border-l lg:pt-0 lg:pl-5">
                                                <div className="lg:text-right">
                                                    <p className="text-xl font-bold">
                                                        {result.cheapest_rate
                                                            ?.total_amount
                                                            ? formatMoney(
                                                                  Number(
                                                                      result
                                                                          .cheapest_rate
                                                                          .total_amount,
                                                                  ),
                                                                  result
                                                                      .cheapest_rate
                                                                      .total_currency ??
                                                                      'GBP',
                                                              )
                                                            : '—'}
                                                    </p>
                                                    <p className="text-xs text-muted-foreground">
                                                        cheapest rate
                                                    </p>
                                                </div>
                                                <Button asChild>
                                                    <Link
                                                        href={`${ratesBasePath}/${result.id}/rates?${new URLSearchParams(
                                                            {
                                                                guests: String(
                                                                    filters.guests,
                                                                ),
                                                                rooms: String(
                                                                    filters.rooms,
                                                                ),
                                                                checkInDate:
                                                                    filters.checkInDate,
                                                                checkOutDate:
                                                                    filters.checkOutDate,
                                                            },
                                                        ).toString()}`}
                                                    >
                                                        View rooms
                                                    </Link>
                                                </Button>
                                            </div>
                                        </CardContent>
                                    </Card>
                                ))
                            ) : (
                                <EmptyState
                                    icon={BedDouble}
                                    title="No stays found for this search"
                                    description="Try different dates, more guests, or another destination."
                                />
                            )}
                        </div>
                    ) : (
                        <EmptyState
                            icon={BedDouble}
                            title="Search to see hotels"
                            description="Choose a destination and your dates — rates and cancellation terms are confirmed before you pay."
                        />
                    )}
                </section>
            </div>
        </>
    );
}
