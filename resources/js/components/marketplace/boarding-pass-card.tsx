import { QrCode } from 'lucide-react';
import { FlightRouteVisual } from '@/components/marketplace/flight-route-visual';
import { StatusBadge } from '@/components/marketplace/status-badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardTitle } from '@/components/ui/card';
import type { FlightOffer } from '@/types/marketplace';

/**
 * Boarding-pass style preview (mobile flight-app reference). Prototype
 * only: it always reads "Pending confirmation" because a booking must
 * never look confirmed before the provider confirms it (spec §12.5).
 */
export function BoardingPassCard({ offer }: { offer: FlightOffer }) {
    const fields = [
        { label: 'Passenger (sample)', value: 'Amara Okafor' },
        { label: 'Flight', value: offer.airline },
        { label: 'Date', value: '12 Dec 2026' },
        { label: 'Boarding', value: 'After confirmation' },
        { label: 'Seat', value: 'Assigned by provider' },
        { label: 'Booking ref (sample)', value: 'EX-2026-001' },
    ];

    return (
        <Card className="overflow-hidden py-0">
            <div aria-hidden="true" className="flex h-1.5">
                <span className="flex-1 bg-bauhaus-red" />
                <span className="flex-1 bg-bauhaus-yellow" />
                <span className="flex-1 bg-bauhaus-blue" />
            </div>
            <div className="bg-[#1C1B17] px-5 py-3 text-white">
                <div className="flex flex-wrap items-center justify-between gap-2">
                    <CardTitle className="text-base text-white">
                        Booking preview — {offer.routeLabel}
                    </CardTitle>
                    <StatusBadge status="pending_confirmation" />
                </div>
            </div>
            <CardContent className="px-5 py-5">
                <FlightRouteVisual offer={offer} />
                <div
                    aria-hidden="true"
                    className="relative my-5 border-t border-dashed"
                >
                    <span className="absolute -top-2.5 -left-5 size-5 rounded-full border bg-card" />
                    <span className="absolute -top-2.5 -right-5 size-5 rounded-full border bg-card" />
                </div>
                <div className="grid gap-4 sm:grid-cols-[minmax(0,1fr)_auto]">
                    <dl className="grid grid-cols-2 gap-x-4 gap-y-3 sm:grid-cols-3">
                        {fields.map((field) => (
                            <div key={field.label}>
                                <dt className="text-xs text-muted-foreground">
                                    {field.label}
                                </dt>
                                <dd className="text-sm font-medium text-pretty">
                                    {field.value}
                                </dd>
                            </div>
                        ))}
                    </dl>
                    <div className="flex items-center gap-3 sm:flex-col sm:items-center sm:justify-center">
                        <span className="flex size-16 items-center justify-center rounded-xl border bg-muted">
                            <QrCode aria-hidden="true" className="size-8" />
                        </span>
                        <span className="text-xs text-muted-foreground">
                            Sample only
                        </span>
                    </div>
                </div>
                <div className="mt-5 flex flex-wrap items-center justify-between gap-3 border-t pt-4">
                    <p className="max-w-md text-xs text-pretty text-muted-foreground">
                        This preview does not confirm a booking. In the live
                        product, confirmation details only appear after the
                        flight provider confirms.
                    </p>
                    <Button variant="outline" disabled>
                        Ticket available after confirmation
                    </Button>
                </div>
            </CardContent>
        </Card>
    );
}
