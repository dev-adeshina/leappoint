import { Head, Link } from '@inertiajs/react';
import { Plane } from 'lucide-react';
import { FlightPassengerForm } from '@/components/marketplace/flight-passenger-form';
import { FlightSliceSummary } from '@/components/marketplace/flight-slice-summary';
import { PageHeader } from '@/components/marketplace/page-header';
import { StatusBadge } from '@/components/marketplace/status-badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { formatMoney } from '@/types/marketplace';
import type { FlightOfferResult } from '@/types/marketplace';

interface ProviderClientOption {
    id: string;
    name: string;
    email: string;
    userName: string | null;
    userEmail: string | null;
}

const selectClasses =
    'h-11 w-full rounded-lg border border-input bg-white px-3 text-sm shadow-sm outline-none focus-visible:ring-[3px] focus-visible:ring-ring';

function splitName(name: string): { givenName: string; familyName: string } {
    const parts = name.trim().split(/\s+/, 2);

    return {
        givenName: parts[0] ?? '',
        familyName: parts[1] ?? '',
    };
}

export default function ProviderFlightBook({
    offer,
    offerRequestId,
    preview,
    componentClientKey,
    clients,
    selectedClientId,
}: {
    offer: FlightOfferResult;
    offerRequestId: string | null;
    preview: boolean;
    componentClientKey: string | null;
    clients: ProviderClientOption[];
    selectedClientId: string | null;
}) {
    const passengerCount =
        offer.passengers.length > 0 ? offer.passengers.length : 1;
    const preselected =
        clients.find((client) => client.id === selectedClientId) ?? null;
    const leadSource = preselected?.userName
        ? splitName(preselected.userName)
        : preselected
          ? splitName(preselected.name)
          : { givenName: '', familyName: '' };

    return (
        <>
            <Head title="Book flight for client" />
            <div className="flex flex-col gap-6">
                <PageHeader
                    title="Book flight for a client"
                    description="Passenger details are sent to Duffel and the airline exactly as entered — check them against the client's passport or ID."
                    actions={
                        <Button variant="outline" asChild>
                            <Link href="/provider/flights">Back to search</Link>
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
                    action={`/provider/flights/book/${offer.id}`}
                    offer={offer}
                    offerRequestId={offerRequestId}
                    leadDefaults={{
                        ...leadSource,
                        email:
                            preselected?.userEmail ?? preselected?.email ?? '',
                    }}
                    submitLabel="Confirm booking for client"
                    componentClientKey={componentClientKey}
                >
                    {(errors) => (
                        <Card className="py-0">
                            <CardHeader className="px-5 pt-5 pb-2">
                                <CardTitle className="text-base">
                                    Client
                                </CardTitle>
                            </CardHeader>
                            <CardContent className="grid gap-1 px-5 pb-5">
                                <Label htmlFor="provider-client">
                                    Booking for
                                </Label>
                                {clients.length > 0 ? (
                                    <select
                                        id="provider-client"
                                        name="providerClientId"
                                        required
                                        defaultValue={selectedClientId ?? ''}
                                        className={selectClasses}
                                    >
                                        <option value="" disabled>
                                            Choose a client
                                        </option>
                                        {clients.map((client) => (
                                            <option
                                                key={client.id}
                                                value={client.id}
                                            >
                                                {client.name} — {client.email}
                                            </option>
                                        ))}
                                    </select>
                                ) : (
                                    <Input
                                        id="provider-client"
                                        disabled
                                        placeholder="No clients yet — add one from the Clients page first"
                                        className="h-11 rounded-lg"
                                    />
                                )}
                                {errors.providerClientId ? (
                                    <p
                                        role="alert"
                                        className="text-sm font-medium text-red-600"
                                    >
                                        {errors.providerClientId}
                                    </p>
                                ) : null}
                                <p className="text-xs text-pretty text-muted-foreground">
                                    The booking is recorded under this client
                                    and appears in their account when they are a
                                    Leappoint user.
                                </p>
                            </CardContent>
                        </Card>
                    )}
                </FlightPassengerForm>
            </div>
        </>
    );
}
