import { Link } from '@inertiajs/react';
import { BedDouble, Plane, RotateCcw, SlidersHorizontal } from 'lucide-react';
import { useMemo, useState } from 'react';
import type { FormEvent } from 'react';
import { AirplaneWatermark } from '@/components/marketplace/airplane-watermark';
import { BoardingPassCard } from '@/components/marketplace/boarding-pass-card';
import { EmptyState } from '@/components/marketplace/empty-state';
import { FlightRouteVisual } from '@/components/marketplace/flight-route-visual';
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
import { cn } from '@/lib/utils';
import { mockFlightOffers } from '@/data/mock';
import { formatMoney } from '@/types/marketplace';
import type { FlightOffer } from '@/types/marketplace';

const MAX_PRICE = 1000;
const fieldClasses =
    'h-11 rounded-xl border-0 bg-muted px-3 text-sm shadow-none focus-visible:ring-primary/30';

export default function Flights() {
    const [searched, setSearched] = useState(false);
    const [searching, setSearching] = useState(false);
    const [showFilters, setShowFilters] = useState(false);
    const [tripType, setTripType] = useState<'round' | 'oneway'>('round');
    const [nonStopOnly, setNonStopOnly] = useState(false);
    const [maxPrice, setMaxPrice] = useState(MAX_PRICE);
    const [selectedOffer, setSelectedOffer] = useState<FlightOffer | null>(
        null,
    );

    const results = useMemo(
        () =>
            mockFlightOffers.filter(
                (offer) =>
                    offer.totalPrice <= maxPrice &&
                    (!nonStopOnly || offer.stopsLabel === 'Non-stop'),
            ),
        [maxPrice, nonStopOnly],
    );

    const handleSearch = (event: FormEvent<HTMLFormElement>) => {
        event.preventDefault();
        setSelectedOffer(null);
        setSearching(true);
        // Simulated provider latency so the loading skeleton is real (spec §12.1).
        window.setTimeout(() => {
            setSearched(true);
            setSearching(false);
        }, 650);
    };

    const resetFilters = () => {
        setNonStopOnly(false);
        setMaxPrice(MAX_PRICE);
    };

    return (
        <div className="relative">
            <AirplaneWatermark className="pointer-events-none absolute top-24 -right-16 size-96 rotate-45 text-foreground opacity-[0.05]" />
            <div className="relative mx-auto flex max-w-[1280px] flex-col gap-10 px-4 py-8 sm:px-6 lg:py-12">
                <section
                    className="flex flex-col gap-5"
                    aria-label="Flight search"
                >
                    <PageHeader
                        title="Flights"
                        description="Search flights and book directly, or ask a provider to arrange a booking for you. Sample offers below are prototype data — not live inventory."
                    />

                    <form
                        onSubmit={handleSearch}
                        className="rounded-2xl border bg-card p-4 shadow-lg sm:p-5"
                    >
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
                                        aria-pressed={tripType === value}
                                        onClick={() => setTripType(value)}
                                        className={cn(
                                            'rounded-full px-3.5 py-1.5 text-sm font-medium transition-colors',
                                            tripType === value
                                                ? 'bg-[#1C1B17] text-white shadow-sm'
                                                : 'text-muted-foreground hover:text-foreground',
                                        )}
                                    >
                                        {label}
                                    </button>
                                ))}
                            </div>
                            <span className="text-xs text-muted-foreground">
                                Multi-city is not supported by the prototype
                            </span>
                        </div>

                        <div className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-[1fr_1fr_1fr_1fr_auto]">
                            <div className="flex flex-col gap-1.5">
                                <Label
                                    htmlFor="flight-from"
                                    className="text-[11px] font-semibold tracking-widest text-muted-foreground uppercase"
                                >
                                    From
                                </Label>
                                <Input
                                    id="flight-from"
                                    placeholder="London (LHR)"
                                    className={fieldClasses}
                                />
                            </div>
                            <div className="flex flex-col gap-1.5">
                                <Label
                                    htmlFor="flight-to"
                                    className="text-[11px] font-semibold tracking-widest text-muted-foreground uppercase"
                                >
                                    To
                                </Label>
                                <Input
                                    id="flight-to"
                                    placeholder="New York (JFK)"
                                    className={fieldClasses}
                                />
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
                                    type="date"
                                    className={fieldClasses}
                                />
                            </div>
                            <div className="flex flex-col gap-1.5">
                                <Label
                                    htmlFor="flight-travellers"
                                    className="text-[11px] font-semibold tracking-widest text-muted-foreground uppercase"
                                >
                                    Travellers
                                </Label>
                                <select
                                    id="flight-travellers"
                                    defaultValue="1"
                                    className="h-11 w-full rounded-xl border-0 border-input bg-muted px-3 text-sm outline-none focus-visible:ring-[3px] focus-visible:ring-primary/30"
                                >
                                    <option value="1">1 traveller</option>
                                    <option value="2">2 travellers</option>
                                    <option value="3">3 travellers</option>
                                    <option value="4">4 travellers</option>
                                </select>
                            </div>
                            <Button
                                type="submit"
                                className="h-11 shrink-0 self-end bg-bauhaus-red px-6 text-white shadow-[3px_3px_0_0_var(--ink)] hover:bg-[#BC2E1F]"
                            >
                                <Plane aria-hidden="true" />
                                Search flights
                            </Button>
                        </div>
                    </form>

                    {searching ? (
                        <div className="flex flex-col gap-3" aria-live="polite">
                            <p className="sr-only">Searching sample flights…</p>
                            <Skeleton className="h-36 w-full rounded-2xl" />
                            <Skeleton className="h-36 w-full rounded-2xl" />
                        </div>
                    ) : searched ? (
                        <>
                            <div className="lg:hidden">
                                <Button
                                    type="button"
                                    variant="outline"
                                    aria-expanded={showFilters}
                                    onClick={() =>
                                        setShowFilters((value) => !value)
                                    }
                                >
                                    <SlidersHorizontal aria-hidden="true" />
                                    {showFilters
                                        ? 'Hide filters'
                                        : 'Show filters'}
                                </Button>
                            </div>
                            <div className="grid items-start gap-4 lg:grid-cols-[260px_minmax(0,1fr)]">
                                <Card
                                    className={cn(
                                        'py-0 lg:sticky lg:top-24',
                                        !showFilters && 'hidden lg:block',
                                    )}
                                >
                                    <CardHeader className="flex-row items-center justify-between px-5 pt-5 pb-2">
                                        <CardTitle className="text-base">
                                            Filters
                                        </CardTitle>
                                        <Button
                                            type="button"
                                            variant="ghost"
                                            size="sm"
                                            onClick={resetFilters}
                                            className="h-auto px-1.5 py-0.5 text-xs"
                                        >
                                            <RotateCcw
                                                aria-hidden="true"
                                                className="size-3.5"
                                            />
                                            Reset
                                        </Button>
                                    </CardHeader>
                                    <CardContent className="flex flex-col gap-5 px-5 pb-5">
                                        <label className="flex items-center gap-2.5 text-sm">
                                            <input
                                                type="checkbox"
                                                checked={nonStopOnly}
                                                onChange={(event) =>
                                                    setNonStopOnly(
                                                        event.target.checked,
                                                    )
                                                }
                                                className="size-4 rounded accent-primary"
                                            />
                                            Non-stop only
                                        </label>
                                        <div>
                                            <label
                                                htmlFor="flight-max-price"
                                                className="flex items-center justify-between text-sm font-medium"
                                            >
                                                Max price
                                                <span className="font-semibold text-primary">
                                                    {formatMoney(
                                                        maxPrice,
                                                        'GBP',
                                                    )}
                                                </span>
                                            </label>
                                            <input
                                                id="flight-max-price"
                                                type="range"
                                                min={300}
                                                max={MAX_PRICE}
                                                step={50}
                                                value={maxPrice}
                                                onChange={(event) =>
                                                    setMaxPrice(
                                                        Number(
                                                            event.target.value,
                                                        ),
                                                    )
                                                }
                                                className="mt-2 w-full accent-primary"
                                            />
                                            <div className="flex justify-between text-xs text-muted-foreground">
                                                <span>
                                                    {formatMoney(300, 'GBP')}
                                                </span>
                                                <span>
                                                    {formatMoney(
                                                        MAX_PRICE,
                                                        'GBP',
                                                    )}
                                                </span>
                                            </div>
                                        </div>
                                        <p className="text-xs text-pretty text-muted-foreground">
                                            Only filters supported by the sample
                                            data are shown. Live filters will
                                            match what the booking provider
                                            returns.
                                        </p>
                                    </CardContent>
                                </Card>

                                <div
                                    className="flex min-w-0 flex-col gap-3"
                                    aria-live="polite"
                                >
                                    <p className="text-sm text-muted-foreground">
                                        {results.length} sample{' '}
                                        {results.length === 1
                                            ? 'flight'
                                            : 'flights'}{' '}
                                        ·{' '}
                                        {tripType === 'round'
                                            ? 'Round trip'
                                            : 'One way'}
                                    </p>

                                    {results.length > 0 ? (
                                        results.map((offer) => (
                                            <Card
                                                key={offer.id}
                                                className={cn(
                                                    'py-0 transition-shadow hover:shadow-md',
                                                    selectedOffer?.id ===
                                                        offer.id &&
                                                        'border-primary ring-[3px] ring-primary/30',
                                                )}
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
                                                                {offer.airline}
                                                            </p>
                                                            <StatusBadge
                                                                status={
                                                                    offer.bookingStatus
                                                                }
                                                                label="Available (sample)"
                                                            />
                                                            <span className="text-xs text-muted-foreground">
                                                                {
                                                                    offer.stopsLabel
                                                                }
                                                            </span>
                                                        </div>
                                                        <FlightRouteVisual
                                                            offer={offer}
                                                        />
                                                        <p className="mt-2 text-xs text-muted-foreground">
                                                            {offer.restrictions}
                                                        </p>
                                                    </div>
                                                    <div className="flex items-center justify-between gap-3 border-t pt-3 lg:w-44 lg:flex-col lg:items-stretch lg:border-t-0 lg:border-l lg:pt-0 lg:pl-5">
                                                        <div className="lg:text-right">
                                                            <p className="text-xl font-bold">
                                                                {formatMoney(
                                                                    offer.totalPrice,
                                                                    offer.currency,
                                                                )}
                                                            </p>
                                                            <p className="text-xs text-muted-foreground">
                                                                total · sample
                                                                fare
                                                            </p>
                                                        </div>
                                                        <Button
                                                            type="button"
                                                            onClick={() =>
                                                                setSelectedOffer(
                                                                    offer,
                                                                )
                                                            }
                                                            aria-pressed={
                                                                selectedOffer?.id ===
                                                                offer.id
                                                            }
                                                        >
                                                            {selectedOffer?.id ===
                                                            offer.id
                                                                ? 'Preview shown'
                                                                : 'Review booking'}
                                                        </Button>
                                                    </div>
                                                </div>
                                            </Card>
                                        ))
                                    ) : (
                                        <EmptyState
                                            icon={Plane}
                                            title="No sample flights match these filters"
                                            description="Raise the max price or turn off “non-stop only” to see the other sample offers."
                                            action={
                                                <Button
                                                    variant="outline"
                                                    onClick={resetFilters}
                                                >
                                                    Reset filters
                                                </Button>
                                            }
                                        />
                                    )}

                                    {selectedOffer ? (
                                        <BoardingPassCard
                                            offer={selectedOffer}
                                        />
                                    ) : null}
                                </div>
                            </div>
                        </>
                    ) : (
                        <EmptyState
                            icon={Plane}
                            title="Search to see sample offers"
                            description="Enter a route and dates above. Results in this prototype are clearly labelled sample data, shown after a search like the live product."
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
                            theirs.
                        </p>
                    </CardContent>
                </Card>
            </div>
        </div>
    );
}
