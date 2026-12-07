import { Link } from '@inertiajs/react';
import { ArrowRight, Globe2, Languages } from 'lucide-react';
import {
    Card,
    CardContent,
    CardFooter,
    CardHeader,
    CardTitle,
} from '@/components/ui/card';
import { formatMoney } from '@/types/marketplace';
import type { ServiceListing } from '@/types/marketplace';

function initials(name: string): string {
    return name
        .split(' ')
        .map((part) => part[0])
        .slice(0, 2)
        .join('')
        .toUpperCase();
}

function priceLabel(service: ServiceListing): string {
    if (service.pricingMethod === 'quote' || service.price === null) {
        return 'Request a quote';
    }

    const formatted = formatMoney(service.price, service.currency);

    return service.pricingMethod === 'both' ? `From ${formatted}` : formatted;
}

/** Public service listing card (spec §7.2). Soft reference-style card; only real listing fields. */
export function ServiceCard({ service }: { service: ServiceListing }) {
    return (
        <Card className="group h-full gap-0 overflow-hidden rounded-2xl border-border bg-card py-0 shadow-none transition-colors hover:border-foreground/25">
            <div className="flex flex-1 flex-col">
                <CardHeader className="gap-4 px-6 pt-6 pb-2">
                    <span className="inline-flex w-fit items-center rounded-full border border-border bg-muted px-3 py-1 font-display text-xs font-medium text-muted-foreground">
                        <span>{service.category}</span>
                    </span>
                    <div className="flex items-center gap-3">
                        <span
                            aria-hidden="true"
                            className="flex size-9 shrink-0 items-center justify-center rounded-full bg-muted font-display text-xs font-medium text-foreground"
                        >
                            {initials(service.providerName)}
                        </span>
                        <p className="min-w-0 leading-tight">
                            <span className="block truncate font-display text-sm font-medium text-foreground">
                                {service.providerName}
                            </span>
                            <span className="block font-body text-[13px] leading-5 font-light text-muted-foreground">
                                {service.providerTypeLabel}
                            </span>
                        </p>
                    </div>
                </CardHeader>

                <CardContent className="flex flex-1 flex-col gap-3 px-6 pb-6">
                    <div className="flex flex-col gap-2">
                        <CardTitle className="font-display text-xl leading-7 font-semibold tracking-[-0.01em] text-pretty">
                            {service.name}
                        </CardTitle>
                        <p className="line-clamp-3 font-body text-sm leading-6 font-light text-pretty text-muted-foreground">
                            {service.shortDescription}
                        </p>
                    </div>
                    <ul className="flex flex-col gap-1.5 pt-2 font-body text-[13px] leading-5 font-light text-muted-foreground">
                        <li className="flex items-center gap-2">
                            <Globe2
                                aria-hidden="true"
                                className="size-4 shrink-0 text-muted-foreground"
                            />
                            <span className="truncate">
                                {service.destinations.join(', ')}
                            </span>
                        </li>
                        <li className="flex items-center gap-2">
                            <Languages
                                aria-hidden="true"
                                className="size-4 shrink-0 text-muted-foreground"
                            />
                            <span className="truncate">
                                {service.languages.join(', ')} ·{' '}
                                {service.estimatedDuration.replace(
                                    '(estimate)',
                                    'estimate',
                                )}
                            </span>
                        </li>
                    </ul>
                </CardContent>

                <CardFooter className="mt-auto flex items-center justify-between gap-3 border-t border-border px-6 py-4">
                    <p className="font-display text-lg leading-6 font-semibold tracking-[-0.01em] tabular-nums">
                        {priceLabel(service)}
                    </p>
                    <Link
                        href={`/services/${service.id}`}
                        className="inline-flex shrink-0 items-center gap-1.5 font-display text-sm font-medium whitespace-nowrap text-foreground underline-offset-4 hover:underline"
                    >
                        View details
                        <ArrowRight aria-hidden="true" className="size-4" />
                    </Link>
                </CardFooter>
            </div>
        </Card>
    );
}
