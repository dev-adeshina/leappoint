import type { ReactNode } from 'react';
import { BedDouble } from 'lucide-react';
import { StatusBadge } from '@/components/marketplace/status-badge';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { formatMoney } from '@/types/marketplace';
import type { HotelBookingSummary } from '@/types/marketplace';

export function boardTypeLabel(boardType: string | null): string {
    const labels: Record<string, string> = {
        room_only: 'Room only',
        breakfast_included: 'Breakfast included',
        half_board: 'Half board',
        full_board: 'Full board',
    };

    return boardType !== null ? (labels[boardType] ?? boardType) : 'Room rate';
}

/**
 * Hotel booking detail card shared by customer and provider
 * workspaces. `actions` renders workspace-specific controls.
 */
export function HotelBookingDetailCard({
    booking,
    actions,
}: {
    booking: HotelBookingSummary;
    actions?: ReactNode;
}) {
    return (
        <Card className="py-0">
            <CardHeader className="gap-1 px-5 pt-5 pb-2">
                <div className="flex flex-wrap items-center gap-2">
                    <span className="flex size-8 items-center justify-center rounded-lg bg-primary/10 text-primary">
                        <BedDouble aria-hidden="true" className="size-4" />
                    </span>
                    <CardTitle className="text-base">
                        {booking.accommodationName}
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
                {booking.accommodation?.images[0] ? (
                    <img
                        src={booking.accommodation.images[0]}
                        alt={booking.accommodationName}
                        className="h-44 w-full rounded-lg object-cover"
                    />
                ) : null}

                <dl className="grid gap-x-6 gap-y-2 text-sm sm:grid-cols-2">
                    <div>
                        <dt className="text-muted-foreground">
                            Booking reference
                        </dt>
                        <dd className="font-medium">{booking.reference}</dd>
                    </div>
                    <div>
                        <dt className="text-muted-foreground">Stay</dt>
                        <dd className="font-medium">
                            {booking.checkInDate ?? '—'} →{' '}
                            {booking.checkOutDate ?? '—'} · {booking.roomsCount}{' '}
                            {booking.roomsCount === 1 ? 'room' : 'rooms'}
                        </dd>
                    </div>
                    <div>
                        <dt className="text-muted-foreground">Guests</dt>
                        <dd className="font-medium">
                            {booking.guestNames.join(', ') ||
                                `${booking.guestsCount}`}
                        </dd>
                    </div>
                    <div>
                        <dt className="text-muted-foreground">Rate</dt>
                        <dd className="font-medium">
                            {boardTypeLabel(booking.rate?.board_type ?? null)}
                            {booking.rate
                                ? booking.rate.refundable
                                    ? ' · refundable'
                                    : ' · non-refundable'
                                : ''}
                        </dd>
                    </div>
                    {booking.rate &&
                    booking.rate.cancellation_timeline.length > 0 ? (
                        <div className="sm:col-span-2">
                            <dt className="text-muted-foreground">
                                Cancellation terms
                            </dt>
                            <dd className="font-medium text-pretty">
                                {booking.rate.cancellation_timeline
                                    .map(
                                        (entry) =>
                                            `${entry.deadline ? `${entry.deadline} · ` : ''}${entry.description ?? ''}`,
                                    )
                                    .join(' · ')}
                            </dd>
                        </div>
                    ) : null}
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
                        <dt className="text-muted-foreground">Booked</dt>
                        <dd className="font-medium">
                            {booking.confirmedAtLabel ?? booking.createdAtLabel}
                        </dd>
                    </div>
                    {booking.specialRequests ? (
                        <div className="sm:col-span-2">
                            <dt className="text-muted-foreground">
                                Special requests
                            </dt>
                            <dd className="font-medium text-pretty">
                                {booking.specialRequests}
                            </dd>
                        </div>
                    ) : null}
                    {booking.keyCollection ? (
                        <div className="sm:col-span-2">
                            <dt className="text-muted-foreground">
                                Key collection
                            </dt>
                            <dd className="font-medium text-pretty">
                                See your confirmation for check-in instructions.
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
