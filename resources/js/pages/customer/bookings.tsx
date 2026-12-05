import { Head, Link } from '@inertiajs/react';
import { BedDouble, Plane } from 'lucide-react';
import { BoardingPassCard } from '@/components/marketplace/boarding-pass-card';
import { EmptyState } from '@/components/marketplace/empty-state';
import { PageHeader } from '@/components/marketplace/page-header';
import { Button } from '@/components/ui/button';
import {
    Card,
    CardContent,
    CardDescription,
    CardHeader,
    CardTitle,
} from '@/components/ui/card';
import { mockFlightOffers } from '@/data/mock';

export default function CustomerBookings() {
    const sampleOffer = mockFlightOffers[0];

    return (
        <>
            <Head title="Travel bookings" />
            <div className="flex flex-col gap-6">
                <PageHeader
                    title="Travel bookings"
                    description="Flights and hotels you booked directly, or that a provider arranged for you."
                />

                <EmptyState
                    icon={Plane}
                    title="No confirmed travel bookings yet"
                    description="Search flights to book directly, or ask a provider to arrange travel on your behalf — confirmed bookings will appear here with their real status."
                    action={
                        <Button asChild>
                            <Link href="/flights">Search flights</Link>
                        </Button>
                    }
                />

                <section
                    aria-labelledby="sample-booking"
                    className="flex flex-col gap-3"
                >
                    <div>
                        <h2 id="sample-booking" className="font-semibold">
                            How a booking will look
                        </h2>
                        <p className="text-sm text-pretty text-muted-foreground">
                            Sample preview only — a real booking is never shown
                            as confirmed until the provider confirms it.
                        </p>
                    </div>
                    {sampleOffer ? (
                        <BoardingPassCard offer={sampleOffer} />
                    ) : null}
                </section>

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
                        <CardTitle className="pt-1">
                            Hotels — coming in Phase 3
                        </CardTitle>
                        <CardDescription className="text-pretty">
                            A hotel provider has not been selected yet, so hotel
                            bookings cannot be listed here. Flight bookings
                            arrive with the Duffel integration in Phase 3.
                        </CardDescription>
                    </CardHeader>
                    <CardContent className="px-5 pb-5">
                        <Button variant="outline" asChild>
                            <Link href="/flights#hotels">
                                See the hotels entry point
                            </Link>
                        </Button>
                    </CardContent>
                </Card>
            </div>
        </>
    );
}
