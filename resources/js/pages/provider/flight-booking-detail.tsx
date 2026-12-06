import { Head, Link } from '@inertiajs/react';
import { FlightBookingActions } from '@/components/marketplace/flight-booking-actions';
import { FlightBookingDetailCard } from '@/components/marketplace/flight-booking-detail-card';
import { PageHeader } from '@/components/marketplace/page-header';
import { Button } from '@/components/ui/button';
import type { FlightBookingSummary } from '@/types/marketplace';

export default function ProviderFlightBookingDetail({
    booking,
    client,
}: {
    booking: FlightBookingSummary;
    client: { id: string | null; name: string | null };
}) {
    return (
        <>
            <Head title={`Booking ${booking.reference}`} />
            <div className="flex flex-col gap-6">
                <PageHeader
                    title={`Booking ${booking.reference}`}
                    description={
                        client.name
                            ? `Flight booking arranged for ${client.name}.`
                            : 'Flight booking arranged by your provider account.'
                    }
                    actions={
                        <Button variant="outline" asChild>
                            <Link href="/provider/bookings">All bookings</Link>
                        </Button>
                    }
                />

                <FlightBookingDetailCard
                    booking={booking}
                    actions={
                        <FlightBookingActions
                            status={booking.status}
                            cancelUrl={`/provider/bookings/${booking.id}/cancel`}
                            syncUrl={`/provider/bookings/${booking.id}/sync`}
                        />
                    }
                />
            </div>
        </>
    );
}
