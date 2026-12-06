import { Head, Link } from '@inertiajs/react';
import { FlightBookingActions } from '@/components/marketplace/flight-booking-actions';
import { HotelBookingDetailCard } from '@/components/marketplace/hotel-booking-detail-card';
import { PageHeader } from '@/components/marketplace/page-header';
import { Button } from '@/components/ui/button';
import type { HotelBookingSummary } from '@/types/marketplace';

export default function CustomerStayBookingDetail({
    booking,
}: {
    booking: HotelBookingSummary;
}) {
    return (
        <>
            <Head title={`Booking ${booking.reference}`} />
            <div className="flex flex-col gap-6">
                <PageHeader
                    title={`Booking ${booking.reference}`}
                    description="Your hotel booking details."
                    actions={
                        <Button variant="outline" asChild>
                            <Link href="/customer/bookings">All bookings</Link>
                        </Button>
                    }
                />

                <HotelBookingDetailCard
                    booking={booking}
                    actions={
                        <FlightBookingActions
                            status={booking.status}
                            cancelUrl={`/customer/stays/${booking.id}/cancel`}
                            syncUrl={`/customer/stays/${booking.id}/sync`}
                        />
                    }
                />
            </div>
        </>
    );
}
