import { Head, Link } from '@inertiajs/react';
import { FlightBookingActions } from '@/components/marketplace/flight-booking-actions';
import { FlightBookingDetailCard } from '@/components/marketplace/flight-booking-detail-card';
import { PageHeader } from '@/components/marketplace/page-header';
import { Button } from '@/components/ui/button';
import type { FlightBookingSummary } from '@/types/marketplace';

export default function CustomerFlightBookingDetail({
    booking,
}: {
    booking: FlightBookingSummary;
}) {
    return (
        <>
            <Head title={`Booking ${booking.reference}`} />
            <div className="flex flex-col gap-6">
                <PageHeader
                    title={`Booking ${booking.reference}`}
                    description="Your flight booking details. The airline reference is shown once the airline confirms ticketing."
                    actions={
                        <Button variant="outline" asChild>
                            <Link href="/customer/bookings">All bookings</Link>
                        </Button>
                    }
                />

                <FlightBookingDetailCard
                    booking={booking}
                    actions={
                        <FlightBookingActions
                            status={booking.status}
                            cancelUrl={`/customer/bookings/${booking.id}/cancel`}
                            syncUrl={`/customer/bookings/${booking.id}/sync`}
                        />
                    }
                />
            </div>
        </>
    );
}
