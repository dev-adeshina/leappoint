import { Head, Link } from '@inertiajs/react';
import { BedDouble, Plane } from 'lucide-react';
import { useState } from 'react';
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
import { Label } from '@/components/ui/label';
import { mockClients, mockFlightOffers } from '@/data/mock';

export default function ProviderBookings() {
    const [clientId, setClientId] = useState(mockClients[0]?.id ?? '');
    const client = mockClients.find((item) => item.id === clientId);
    const sampleOffer = mockFlightOffers[0];

    return (
        <>
            <Head title="Travel bookings" />
            <div className="flex flex-col gap-6">
                <PageHeader
                    title="Travel bookings for clients"
                    description="Search and book flights on behalf of a client using the same tools customers use. The booking is recorded under both your organisation and the client."
                />

                <Card className="py-0">
                    <CardContent className="flex flex-col gap-4 px-5 py-5 sm:flex-row sm:items-end">
                        <div className="flex min-w-0 flex-1 flex-col gap-2">
                            <Label htmlFor="booking-client">
                                Booking for client
                            </Label>
                            <select
                                id="booking-client"
                                value={clientId}
                                onChange={(event) =>
                                    setClientId(event.target.value)
                                }
                                className="h-11 w-full max-w-md rounded-lg border border-input bg-white px-3 text-sm shadow-sm outline-none focus-visible:ring-[3px] focus-visible:ring-ring"
                            >
                                {mockClients.map((item) => (
                                    <option key={item.id} value={item.id}>
                                        {item.name} — {item.email}
                                    </option>
                                ))}
                            </select>
                            {client ? (
                                <p className="text-xs text-pretty text-muted-foreground">
                                    The selected client stays visible at every
                                    step so a booking is never made for the
                                    wrong person.
                                </p>
                            ) : null}
                        </div>
                        <Button asChild className="shrink-0">
                            <Link href="/flights">
                                <Plane aria-hidden="true" />
                                Search flights for{' '}
                                {client ? client.name.split(' ')[0] : 'client'}
                            </Link>
                        </Button>
                    </CardContent>
                </Card>

                <section
                    aria-labelledby="sample-assisted"
                    className="flex flex-col gap-3"
                >
                    <div>
                        <h2 id="sample-assisted" className="font-semibold">
                            Sample assisted booking
                        </h2>
                        <p className="text-sm text-pretty text-muted-foreground">
                            Prototype preview for{' '}
                            {client?.name ?? 'the selected client'}. A real
                            booking only shows as confirmed after the flight
                            provider confirms it — never before.
                        </p>
                    </div>
                    {sampleOffer ? (
                        <BoardingPassCard offer={sampleOffer} />
                    ) : null}
                </section>

                <div className="grid gap-4 md:grid-cols-2">
                    <EmptyState
                        icon={Plane}
                        title="No live assisted bookings yet"
                        description="Flight booking arrives in Phase 3 (Duffel). Nothing here charges a card or holds a seat."
                        action={
                            <Button variant="outline" asChild>
                                <Link href="/flights">Open flight search</Link>
                            </Button>
                        }
                    />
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
                                Hotels — later phase
                            </CardTitle>
                            <CardDescription className="text-pretty">
                                Assisted hotel booking follows the same pattern
                                once a hotel provider is selected.
                            </CardDescription>
                        </CardHeader>
                        <CardContent className="px-5 pb-5 text-sm text-muted-foreground">
                            <p>
                                {client?.bookingsCount ?? 0} existing booking(s)
                                for {client?.name ?? 'this client'} in the
                                prototype data.
                            </p>
                        </CardContent>
                    </Card>
                </div>
            </div>
        </>
    );
}
