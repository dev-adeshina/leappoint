import { Head, Link } from '@inertiajs/react';
import { FlightBookingActions } from '@/components/marketplace/flight-booking-actions';
import { HotelBookingDetailCard } from '@/components/marketplace/hotel-booking-detail-card';
import { PageHeader } from '@/components/marketplace/page-header';
import { Button } from '@/components/ui/button';
import type { HotelBookingSummary } from '@/types/marketplace';

export default function ProviderStayBookingDetail({
    booking,
    client,
}: {
    booking: HotelBookingSummary;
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
                            ? `Hotel booking arranged for ${client.name}.`
                            : 'Hotel booking arranged by your provider account.'
                    }
                    actions={
                        <Button variant="outline" asChild>
                            <Link href="/provider/bookings">All bookings</Link>
                        </Button>
                    }
                />

                <HotelBookingDetailCard
                    booking={booking}
                    actions={
                        <FlightBookingActions
                            status={booking.status}
                            cancelUrl={`/provider/stays/${booking.id}/cancel`}
                            syncUrl={`/provider/stays/${booking.id}/sync`}
                        />
                    }
                />
            </div>
        </>
    );
}
