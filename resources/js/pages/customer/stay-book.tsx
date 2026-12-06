import { Head, Link } from '@inertiajs/react';
import { BedDouble } from 'lucide-react';
import { StayGuestForm } from '@/components/marketplace/stay-guest-form';
import { PageHeader } from '@/components/marketplace/page-header';
import { StatusBadge } from '@/components/marketplace/status-badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { formatMoney } from '@/types/marketplace';
import type { StayQuote } from '@/types/marketplace';

export default function CustomerStayBook({
    quote,
    componentClientKey,
    preview,
    guestsCount,
    roomsCount,
    searchResultId,
    leadGuest,
}: {
    quote: StayQuote;
    componentClientKey: string | null;
    preview: boolean;
    guestsCount: number;
    roomsCount: number;
    searchResultId: string | null;
    leadGuest: {
        givenName: string;
        familyName: string;
        email: string;
    };
}) {
    return (
        <>
            <Head title="Book hotel" />
            <div className="flex flex-col gap-6">
                <PageHeader
                    title="Book this stay"
                    description="Guest details must match photo ID exactly. The rate is re-checked when you confirm."
                    actions={
                        <Button variant="outline" asChild>
                            <Link href="/stays">Back to search</Link>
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
                    action={`/customer/stays/book/${quote.rate?.id ?? ''}`}
                    quoteId={quote.id}
                    searchResultId={searchResultId}
                    guestsCount={guestsCount}
                    roomsCount={roomsCount}
                    leadGuest={leadGuest}
                    componentClientKey={componentClientKey}
                />
            </div>
        </>
    );
}
