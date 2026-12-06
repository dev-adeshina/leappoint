import { Head, Link } from '@inertiajs/react';
import { Plane } from 'lucide-react';
import { FlightPassengerForm } from '@/components/marketplace/flight-passenger-form';
import { FlightSliceSummary } from '@/components/marketplace/flight-slice-summary';
import { PageHeader } from '@/components/marketplace/page-header';
import { StatusBadge } from '@/components/marketplace/status-badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { formatMoney } from '@/types/marketplace';
import type { FlightOfferResult } from '@/types/marketplace';

export default function CustomerFlightBook({
    offer,
    offerRequestId,
    preview,
    componentClientKey,
    leadPassenger,
}: {
    offer: FlightOfferResult;
    offerRequestId: string | null;
    preview: boolean;
    componentClientKey: string | null;
    leadPassenger: {
        givenName: string;
        familyName: string;
        email: string;
    };
}) {
    const passengerCount =
        offer.passengers.length > 0 ? offer.passengers.length : 1;

    return (
        <>
            <Head title="Book flight" />
            <div className="flex flex-col gap-6">
                <PageHeader
                    title="Book this flight"
                    description="Check the passenger details exactly as they appear on passports or ID — the airline will issue tickets in these names."
                    actions={
                        <Button variant="outline" asChild>
                            <Link href="/flights">Back to search</Link>
                        </Button>
                    }
                />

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
                                {offer.owner_name ?? 'Airline'}
                            </CardTitle>
                            {preview ? (
                                <StatusBadge
                                    status="pending"
                                    label="Preview fare"
                                />
                            ) : null}
                        </div>
                    </CardHeader>
                    <CardContent className="flex flex-col gap-4 px-5 pb-5">
                        <FlightSliceSummary slices={offer.slices} />
                        <div className="flex flex-wrap items-baseline justify-between gap-2 border-t pt-3">
                            <p className="text-sm text-muted-foreground">
                                Total for {passengerCount}{' '}
                                {passengerCount === 1
                                    ? 'traveller'
                                    : 'travellers'}
                                {offer.expires_at
                                    ? ' · this fare expires soon — it is re-checked when you confirm'
                                    : ''}
                            </p>
                            <p className="text-xl font-bold">
                                {offer.total_amount !== null
                                    ? formatMoney(
                                          Number(offer.total_amount),
                                          offer.total_currency ?? 'GBP',
                                      )
                                    : '—'}
                            </p>
                        </div>
                    </CardContent>
                </Card>

                <FlightPassengerForm
                    action={`/customer/flights/book/${offer.id}`}
                    offer={offer}
                    offerRequestId={offerRequestId}
                    leadDefaults={leadPassenger}
                    componentClientKey={componentClientKey}
                />
            </div>
        </>
    );
}
