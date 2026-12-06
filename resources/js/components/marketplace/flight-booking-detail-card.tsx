import type { ReactNode } from 'react';
import { Plane } from 'lucide-react';
import { FlightSliceSummary } from '@/components/marketplace/flight-slice-summary';
import { StatusBadge } from '@/components/marketplace/status-badge';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { formatMoney } from '@/types/marketplace';
import type { FlightBookingSummary } from '@/types/marketplace';

/**
 * Booking detail card shared by the customer and provider workspaces.
 * `actions` renders workspace-specific controls (cancel / refresh).
 */
export function FlightBookingDetailCard({
    booking,
    actions,
}: {
    booking: FlightBookingSummary;
    actions?: ReactNode;
}) {
    return (
        <Card className="py-0">
            <CardHeader className="gap-1 px-5 pt-5 pb-2">
                <div className="flex flex-wrap items-center gap-2">
                    <span className="flex size-8 items-center justify-center rounded-lg bg-primary/10 text-primary">
                        <Plane
                            aria-hidden="true"
                            className="size-4 rotate-45"
                        />
                    </span>
                    <CardTitle className="text-base">
                        {booking.origin} → {booking.destination}
                    </CardTitle>
                    <StatusBadge
                        status={booking.status}
                        label={
                            booking.status === 'pending' ? 'Pending' : undefined
                        }
                    />
                </div>
            </CardHeader>
            <CardContent className="flex flex-col gap-4 px-5 pb-5">
                <FlightSliceSummary slices={booking.slices} />

                <dl className="grid gap-x-6 gap-y-2 border-t pt-3 text-sm sm:grid-cols-2">
                    <div>
                        <dt className="text-muted-foreground">
                            Booking reference
                        </dt>
                        <dd className="font-medium">{booking.reference}</dd>
                    </div>
                    {booking.duffelBookingReference ? (
                        <div>
                            <dt className="text-muted-foreground">
                                Airline reference
                            </dt>
                            <dd className="font-medium">
                                {booking.duffelBookingReference}
                            </dd>
                        </div>
                    ) : null}
                    {booking.cardLast4Digits ? (
                        <div>
                            <dt className="text-muted-foreground">
                                Paid by card
                            </dt>
                            <dd className="font-medium">
                                {booking.cardBrand
                                    ? `${booking.cardBrand} `
                                    : ''}
                                •• {booking.cardLast4Digits}
                            </dd>
                        </div>
                    ) : null}
                    <div>
                        <dt className="text-muted-foreground">Travellers</dt>
                        <dd className="font-medium">
                            {booking.passengerNames.join(', ') ||
                                `${booking.passengersCount}`}
                        </dd>
                    </div>
                    <div>
                        <dt className="text-muted-foreground">Total</dt>
                        <dd className="font-medium">
                            {booking.totalAmount !== null
                                ? formatMoney(
                                      Number(booking.totalAmount),
                                      booking.totalCurrency ?? 'GBP',
                                  )
                                : '—'}
                        </dd>
                    </div>
                    {booking.status === 'cancelled' ? (
                        <>
                            <div>
                                <dt className="text-muted-foreground">
                                    Refund
                                </dt>
                                <dd className="font-medium">
                                    {booking.refundAmount !== null
                                        ? formatMoney(
                                              Number(booking.refundAmount),
                                              booking.refundCurrency ??
                                                  booking.totalCurrency ??
                                                  'GBP',
                                          )
                                        : 'Awaiting airline confirmation'}
                                </dd>
                            </div>
                            {booking.cancelledAtLabel ? (
                                <div>
                                    <dt className="text-muted-foreground">
                                        Cancelled
                                    </dt>
                                    <dd className="font-medium">
                                        {booking.cancelledAtLabel}
                                    </dd>
                                </div>
                            ) : null}
                        </>
                    ) : null}
                    <div>
                        <dt className="text-muted-foreground">Booked</dt>
                        <dd className="font-medium">
                            {booking.confirmedAtLabel ?? booking.createdAtLabel}
                        </dd>
                    </div>
                    {booking.providerName ? (
                        <div>
                            <dt className="text-muted-foreground">
                                Arranged by
                            </dt>
                            <dd className="font-medium">
                                {booking.providerName}
                            </dd>
                        </div>
                    ) : null}
                    {booking.bookedByName &&
                    booking.bookedByName !== booking.customerName ? (
                        <div>
                            <dt className="text-muted-foreground">Booked by</dt>
                            <dd className="font-medium">
                                {booking.bookedByName}
                            </dd>
                        </div>
                    ) : null}
                </dl>

                {booking.status === 'failed' && booking.failureReason ? (
                    <p
                        role="alert"
                        className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm font-medium text-red-700 dark:border-red-900 dark:bg-red-950 dark:text-red-300"
                    >
                        This booking could not be completed:{' '}
                        {booking.failureReason}
                    </p>
                ) : null}

                {actions}
            </CardContent>
        </Card>
    );
}
