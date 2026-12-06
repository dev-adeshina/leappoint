import { Head, Link } from '@inertiajs/react';
import { BedDouble } from 'lucide-react';
import { StayGuestForm } from '@/components/marketplace/stay-guest-form';
import { PageHeader } from '@/components/marketplace/page-header';
import { StatusBadge } from '@/components/marketplace/status-badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { formatMoney } from '@/types/marketplace';
import type { StayQuote } from '@/types/marketplace';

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

export default function ProviderStayBook({
    quote,
    componentClientKey,
    preview,
    guestsCount,
    roomsCount,
    searchResultId,
    clients,
    selectedClientId,
}: {
    quote: StayQuote;
    componentClientKey: string | null;
    preview: boolean;
    guestsCount: number;
    roomsCount: number;
    searchResultId: string | null;
    clients: ProviderClientOption[];
    selectedClientId: string | null;
}) {
    const preselected =
        clients.find((client) => client.id === selectedClientId) ?? null;
    const leadSource = preselected?.userName
        ? splitName(preselected.userName)
        : preselected
          ? splitName(preselected.name)
          : { givenName: '', familyName: '' };

    return (
        <>
            <Head title="Book hotel for client" />
            <div className="flex flex-col gap-6">
                <PageHeader
                    title="Book hotel for a client"
                    description="Guest details must match photo ID exactly. The rate is re-checked when you confirm."
                    actions={
                        <Button variant="outline" asChild>
                            <Link href="/provider/stays">Back to search</Link>
                        </Button>
                    }
                />

                <Card className="py-0">
                    <CardHeader className="gap-1 px-5 pt-5 pb-2">
                        <div className="flex flex-wrap items-center gap-2">
                            <span className="flex size-8 items-center justify-center rounded-lg bg-primary/10 text-primary">
                                <BedDouble
                                    aria-hidden="true"
                                    className="size-4"
                                />
                            </span>
                            <CardTitle className="text-base">
                                {quote.accommodation?.name ?? 'Hotel'}
                            </CardTitle>
                            {preview ? (
                                <StatusBadge
                                    status="pending"
                                    label="Preview fare"
                                />
                            ) : null}
                        </div>
                    </CardHeader>
                    <CardContent className="flex flex-col gap-2 px-5 pb-5">
                        <p className="text-sm text-muted-foreground">
                            {quote.check_in_date ?? '—'} →{' '}
                            {quote.check_out_date ?? '—'} · {roomsCount}{' '}
                            {roomsCount === 1 ? 'room' : 'rooms'} ·{' '}
                            {guestsCount}{' '}
                            {guestsCount === 1 ? 'guest' : 'guests'}
                        </p>
                        <div className="flex flex-wrap items-baseline justify-between gap-2 border-t pt-3">
                            <p className="text-sm text-muted-foreground">
                                Total for the stay
                                {quote.expires_at
                                    ? ' · this quote expires soon — the price is re-checked when you confirm'
                                    : ''}
                            </p>
                            <p className="text-xl font-bold">
                                {quote.total_amount !== null
                                    ? formatMoney(
                                          Number(quote.total_amount),
                                          quote.total_currency ?? 'GBP',
                                      )
                                    : '—'}
                            </p>
                        </div>
                    </CardContent>
                </Card>

                <StayGuestForm
                    action={`/provider/stays/book/${quote.rate?.id ?? ''}`}
                    quoteId={quote.id}
                    searchResultId={searchResultId}
                    guestsCount={guestsCount}
                    roomsCount={roomsCount}
                    leadGuest={{
                        ...leadSource,
                        email:
                            preselected?.userEmail ?? preselected?.email ?? '',
                    }}
                    componentClientKey={componentClientKey}
                    submitLabel="Confirm booking for client"
                >
                    {(errors) => (
                        <Card className="py-0">
                            <CardHeader className="px-5 pt-5 pb-2">
                                <CardTitle className="text-base">
                                    Client
                                </CardTitle>
                            </CardHeader>
                            <CardContent className="grid gap-1 px-5 pb-5">
                                <Label htmlFor="provider-stay-client">
                                    Booking for
                                </Label>
                                {clients.length > 0 ? (
                                    <select
                                        id="provider-stay-client"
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
                                        id="provider-stay-client"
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
                </StayGuestForm>
            </div>
        </>
    );
}
