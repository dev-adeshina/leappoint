import { Plane } from 'lucide-react';
import { cn } from '@/lib/utils';
import type { FlightOffer } from '@/types/marketplace';

/** Origin → destination visual used on search result cards (Aeroluxe reference pattern). */
export function FlightRouteVisual({
    offer,
    className,
}: {
    offer: FlightOffer;
    className?: string;
}) {
    return (
        <div
            className={cn(
                'flex min-w-0 items-center gap-3 sm:gap-4',
                className,
            )}
        >
            <div className="min-w-16">
                <p className="text-xs text-muted-foreground">
                    {offer.fromCity}
                </p>
                <p className="text-xl leading-tight font-bold tracking-tight">
                    {offer.fromCode}
                </p>
                <p className="text-xs whitespace-nowrap text-muted-foreground">
                    {offer.departTimeLabel}
                </p>
            </div>

            <div
                className="flex min-w-10 flex-1 flex-col items-center gap-1"
                aria-hidden="true"
            >
                <span className="flex size-7 items-center justify-center rounded-full bg-primary/10 text-primary">
                    <Plane className="size-3.5 rotate-45" />
                </span>
                <span className="relative h-px w-full bg-gradient-to-r from-transparent via-primary/50 to-transparent">
                    <span className="absolute top-1/2 left-0 size-1.5 -translate-y-1/2 rounded-full border border-primary/60 bg-background" />
                    <span className="absolute top-1/2 right-0 size-1.5 -translate-y-1/2 rounded-full border border-primary/60 bg-background" />
                </span>
                <span className="text-xs whitespace-nowrap text-muted-foreground">
                    {offer.durationLabel}
                </span>
            </div>

            <div className="min-w-16 text-right">
                <p className="text-xs text-muted-foreground">{offer.toCity}</p>
                <p className="text-xl leading-tight font-bold tracking-tight">
                    {offer.toCode}
                </p>
                <p className="text-xs whitespace-nowrap text-muted-foreground">
                    {offer.arriveTimeLabel}
                </p>
            </div>
        </div>
    );
}
