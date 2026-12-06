import { Head, Link } from '@inertiajs/react';
import { BedDouble, Plane } from 'lucide-react';
import { EmptyState } from '@/components/marketplace/empty-state';
import { FlightSliceSummary } from '@/components/marketplace/flight-slice-summary';
import { PageHeader } from '@/components/marketplace/page-header';
import { Pagination } from '@/components/marketplace/pagination';
import type { PaginationMeta } from '@/components/marketplace/pagination';
import { StatusBadge } from '@/components/marketplace/status-badge';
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
    FlightBookingSummary,
    HotelBookingSummary,
} from '@/types/marketplace';

export default function ProviderBookings({
    bookings,
    hotelBookings = [],
    pagination,
}: {
    bookings: FlightBookingSummary[];
    hotelBookings?: HotelBookingSummary[];
    pagination: PaginationMeta;
}) {
    return (
        <>
            <Head title="Travel bookings" />
            <div className="flex flex-col gap-6">
                <PageHeader
                    title="Travel bookings for clients"
                    description="Flights booked through your provider accounts, for clients or on their behalf. The booking also appears in the client's account."
                    actions={
                        <Button asChild>
                            <Link href="/provider/flights">Search flights</Link>
                        </Button>
                    }
                />

                {bookings.length > 0 ? (
                    <div className="flex flex-col gap-3">
                        {bookings.map((booking) => (
                            <Card
                                key={booking.id}
                                className="py-0 transition-shadow hover:shadow-md"
                            >
                                <CardHeader className="gap-1 px-5 pt-5 pb-2">
                                    <div className="flex flex-wrap items-center gap-2">
                                        <span className="flex size-8 items-center justify-center rounded-lg bg-primary/10 text-primary">
                                            <Plane
                                                aria-hidden="true"
                                                className="size-4 rotate-45"
                                            />
                                        </span>
                                        <CardTitle className="text-base">
                                            {booking.origin} →{' '}
                                            {booking.destination}
                                        </CardTitle>
                                        <StatusBadge
                                            status={booking.status}
                                            label={
                                                booking.status === 'pending'
                                                    ? 'Pending'
                                                    : undefined
                                            }
                                        />
                                        <span className="text-xs text-muted-foreground">
                                            {booking.reference}
                                        </span>
                                    </div>
                                    <CardDescription>
                                        {booking.passengerNames.join(', ') ||
                                            `${booking.passengersCount} traveller(s)`}
                                        {booking.customerName
                                            ? ` · for ${booking.customerName}`
                                            : ''}
                                    </CardDescription>
                                </CardHeader>
                                <CardContent className="flex flex-col gap-3 px-5 pb-5">
                                    <FlightSliceSummary
                                        slices={booking.slices}
                                    />
                                    <div className="flex flex-wrap items-center justify-between gap-2 border-t pt-3">
                                        <p className="text-sm text-muted-foreground">
                                            {booking.totalAmount !== null
                                                ? formatMoney(
                                                      Number(
                                                          booking.totalAmount,
                                                      ),
                                                      booking.totalCurrency ??
                                                          'GBP',
                                                  )
                                                : '—'}
                                        </p>
                                        <Button
                                            size="sm"
                                            variant="outline"
                                            asChild
                                        >
                                            <Link
                                                href={`/provider/bookings/${booking.id}`}
                                            >
                                                View booking
                                            </Link>
                                        </Button>
                                    </div>
                                </CardContent>
                            </Card>
                        ))}
                        <Pagination meta={pagination} label="bookings" />
                    </div>
                ) : (
                    <EmptyState
                        icon={Plane}
                        title="No travel bookings yet"
                        description="Search flights to book on behalf of a client — the booking will be recorded under your organisation and the client."
                        action={
                            <Button asChild>
                                <Link href="/provider/flights">
                                    Search flights
                                </Link>
                            </Button>
                        }
                    />
                )}

                {hotelBookings.length > 0 ? (
                    <section
                        aria-labelledby="hotel-bookings-heading"
                        className="flex flex-col gap-3"
                    >
                        <h2
                            id="hotel-bookings-heading"
                            className="font-semibold"
                        >
                            Hotel bookings
                        </h2>
                        {hotelBookings.map((booking) => (
                            <Card
                                key={booking.id}
                                className="py-0 transition-shadow hover:shadow-md"
                            >
                                <CardContent className="flex flex-col gap-3 px-5 py-4">
                                    <div className="flex flex-wrap items-center gap-2">
                                        <span className="flex size-8 items-center justify-center rounded-lg bg-primary/10 text-primary">
                                            <BedDouble
                                                aria-hidden="true"
                                                className="size-4"
                                            />
                                        </span>
                                        <p className="font-semibold text-pretty">
                                            {booking.accommodationName}
                                        </p>
                                        <StatusBadge
                                            status={booking.status}
                                            label={
                                                booking.status === 'pending'
                                                    ? 'Pending'
                                                    : undefined
                                            }
                                        />
                                        <span className="text-xs text-muted-foreground">
                                            {booking.reference}
                                        </span>
                                    </div>
                                    <p className="text-sm text-muted-foreground">
                                        {booking.checkInDate ?? '—'} →{' '}
                                        {booking.checkOutDate ?? '—'} ·{' '}
                                        {booking.roomsCount}{' '}
                                        {booking.roomsCount === 1
                                            ? 'room'
                                            : 'rooms'}{' '}
                                        ·{' '}
                                        {booking.guestNames.join(', ') ||
                                            `${booking.guestsCount} guest(s)`}
                                    </p>
                                    <div className="flex items-center justify-between gap-2 border-t pt-3">
                                        <p className="text-sm text-muted-foreground">
                                            {booking.totalAmount !== null
                                                ? formatMoney(
                                                      Number(
                                                          booking.totalAmount,
                                                      ),
                                                      booking.totalCurrency ??
                                                          'GBP',
                                                  )
                                                : '—'}
                                        </p>
                                        <Button
                                            size="sm"
                                            variant="outline"
                                            asChild
                                        >
                                            <Link
                                                href={`/provider/stays/${booking.id}`}
                                            >
                                                View booking
                                            </Link>
                                        </Button>
                                    </div>
                                </CardContent>
                            </Card>
                        ))}
                    </section>
                ) : null}

                <Card className="overflow-hidden py-0">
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
                        <CardTitle className="pt-1">Hotels</CardTitle>
                        <CardDescription className="text-pretty">
                            Search and book hotels directly, or ask a provider
                            to arrange one for you.
                        </CardDescription>
                    </CardHeader>
                    <CardContent className="px-5 pb-5">
                        <Button variant="outline" asChild>
                            <Link href="/provider/stays">Search hotels</Link>
                        </Button>
                    </CardContent>
                </Card>
            </div>
        </>
    );
}
