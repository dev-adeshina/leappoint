import { Head, Link } from '@inertiajs/react';
import { BedDouble } from 'lucide-react';
import { EmptyState } from '@/components/marketplace/empty-state';
import { PageHeader } from '@/components/marketplace/page-header';
import { StatusBadge } from '@/components/marketplace/status-badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { formatMoney } from '@/types/marketplace';
import type { StayRoom } from '@/types/marketplace';

const boardLabels: Record<string, string> = {
    room_only: 'Room only',
    breakfast_included: 'Breakfast included',
    half_board: 'Half board',
    full_board: 'Full board',
};

export default function StayRates({
    searchResultId,
    rooms,
    error,
    preview,
    bookingBasePath,
    context,
}: {
    searchResultId: string;
    rooms: StayRoom[];
    error: string | null;
    preview: boolean;
    bookingBasePath: string;
    context: {
        guestsCount: number;
        roomsCount: number;
        checkInDate: string;
        checkOutDate: string;
    };
}) {
    const bookParams = new URLSearchParams({
        searchResultId,
        guests: String(context.guestsCount),
        rooms: String(context.roomsCount),
    });

    return (
        <>
            <Head title="Rooms & rates" />
            <div className="mx-auto flex max-w-[1280px] flex-col gap-8 px-4 py-8 sm:px-6 lg:py-12">
                <PageHeader
                    title="Rooms & rates"
                    description="Cancellation terms are shown on every rate — check the free-cancellation deadline before you pay."
                    actions={
                        <Button variant="outline" asChild>
                            <Link href="/stays">Back to search</Link>
                        </Button>
                    }
                />

                {error ? (
                    <p
                        role="alert"
                        className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm font-medium text-red-700 dark:border-red-900 dark:bg-red-950 dark:text-red-300"
                    >
                        {error}
                    </p>
                ) : null}

                {preview ? (
                    <div>
                        <StatusBadge status="pending" label="Preview fares" />
                    </div>
                ) : null}

                {rooms.length > 0 ? (
                    rooms.map((room) => (
                        <section
                            key={room.id}
                            aria-label={room.name ?? 'Room'}
                            className="flex flex-col gap-3"
                        >
                            <h2 className="flex items-center gap-2 text-lg font-semibold">
                                <BedDouble
                                    aria-hidden="true"
                                    className="size-5 text-primary"
                                />
                                {room.name ?? 'Room'}
                            </h2>
                            {room.rates.map((rate) => (
                                <Card key={rate.id} className="py-0">
                                    <CardHeader className="px-5 pt-5 pb-2">
                                        <CardTitle className="flex flex-wrap items-center gap-2 text-base">
                                            {boardLabels[
                                                rate.board_type ?? ''
                                            ] ??
                                                rate.board_type ??
                                                'Room rate'}
                                            {rate.refundable ? (
                                                <StatusBadge
                                                    status="published"
                                                    label="Refundable"
                                                />
                                            ) : (
                                                <StatusBadge
                                                    status="cancelled"
                                                    label="Non-refundable"
                                                />
                                            )}
                                        </CardTitle>
                                    </CardHeader>
                                    <CardContent className="flex flex-col gap-3 px-5 pb-5">
                                        {rate.cancellation_timeline.length >
                                        0 ? (
                                            <ul className="flex flex-col gap-1 text-sm text-muted-foreground">
                                                {rate.cancellation_timeline.map(
                                                    (entry, index) => (
                                                        <li
                                                            key={index}
                                                            className="text-pretty"
                                                        >
                                                            {entry.deadline
                                                                ? `${entry.deadline} · `
                                                                : ''}
                                                            {entry.description}
                                                        </li>
                                                    ),
                                                )}
                                            </ul>
                                        ) : (
                                            <p className="text-sm text-muted-foreground">
                                                Cancellation terms are confirmed
                                                with the final quote.
                                            </p>
                                        )}
                                        <div className="flex flex-wrap items-center justify-between gap-2 border-t pt-3">
                                            <p className="text-xl font-bold">
                                                {rate.total_amount
                                                    ? formatMoney(
                                                          Number(
                                                              rate.total_amount,
                                                          ),
                                                          rate.total_currency ??
                                                              'GBP',
                                                      )
                                                    : '—'}
                                            </p>
                                            <Button asChild>
                                                <Link
                                                    href={`${bookingBasePath}/${rate.id}?${bookParams.toString()}`}
                                                >
                                                    Book this rate
                                                </Link>
                                            </Button>
                                        </div>
                                    </CardContent>
                                </Card>
                            ))}
                        </section>
                    ))
                ) : error ? null : (
                    <EmptyState
                        icon={BedDouble}
                        title="No rooms available"
                        description="This property has no available rooms for the selected dates. Try another property."
                        action={
                            <Button variant="outline" asChild>
                                <Link href="/stays">Back to search</Link>
                            </Button>
                        }
                    />
                )}
            </div>
        </>
    );
}
