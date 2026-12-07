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

/** Flat Bauhaus accent bar per category (Industrial Bauhaus catalogue card). */
const categoryAccent: Record<string, string> = {
    'Student visa': 'bg-bauhaus-blue',
    'Work visa': 'bg-bauhaus-red',
    'Tourist visa': 'bg-bauhaus-red',
    'Business visa': 'bg-bauhaus-ochre',
    'Travel services': 'bg-bauhaus-ochre',
};

const categoryDot: Record<string, string> = {
    'Student visa': 'bg-bauhaus-blue',
    'Work visa': 'bg-bauhaus-red',
    'Tourist visa': 'bg-bauhaus-red',
    'Business visa': 'bg-bauhaus-ochre',
    'Travel services': 'bg-bauhaus-ochre',
};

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

/** Public service listing card (spec §7.2). Sharp Industrial Bauhaus card; only real listing fields. */
export function ServiceCard({ service }: { service: ServiceListing }) {
    const accent = categoryAccent[service.category] ?? 'bg-bauhaus-blue';
    const dot = categoryDot[service.category] ?? 'bg-bauhaus-blue';

    return (
        <Card className="group h-full gap-0 overflow-hidden rounded-sharp border-border bg-card py-0 shadow-none transition-colors hover:border-primary">
            <div aria-hidden="true" className={`h-1.5 w-full ${accent}`} />
            <div className="flex flex-1 flex-col">
                <CardHeader className="gap-4 px-6 pt-6 pb-2">
                    <span className="inline-flex w-fit items-center gap-1.5 bg-obsidian px-3 py-1 font-label text-label-md text-chalk">
                        <span aria-hidden="true" className={`size-2 ${dot}`} />
                        <span>{service.category}</span>
                    </span>
                    <div className="flex items-center gap-3">
                        <span
                            aria-hidden="true"
                            className="flex size-9 shrink-0 items-center justify-center rounded-sharp border border-border bg-secondary font-mono text-mono-md text-foreground"
                        >
                            {initials(service.providerName)}
                        </span>
                        <p className="min-w-0 leading-tight">
                            <span className="block truncate font-label text-label-lg text-foreground">
                                {service.providerName}
                            </span>
                            <span className="block font-body text-body-sm text-muted-foreground">
                                {service.providerTypeLabel}
                            </span>
                        </p>
                    </div>
                </CardHeader>

                <CardContent className="flex flex-1 flex-col gap-3 px-6 pb-6">
                    <div className="flex flex-col gap-2">
                        <CardTitle className="font-title text-title-lg font-bold text-pretty">
                            {service.name}
                        </CardTitle>
                        <p className="line-clamp-3 font-body text-body-md text-pretty text-muted-foreground">
                            {service.shortDescription}
                        </p>
                    </div>
                    <ul className="flex flex-col gap-1.5 pt-2 font-body text-body-sm text-muted-foreground">
                        <li className="flex items-center gap-2">
                            <Globe2
                                aria-hidden="true"
                                className="size-4 shrink-0 text-foreground"
                            />
                            <span className="truncate">
                                {service.destinations.join(', ')}
                            </span>
                        </li>
                        <li className="flex items-center gap-2">
                            <Languages
                                aria-hidden="true"
                                className="size-4 shrink-0 text-foreground"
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

                <CardFooter className="mt-auto flex items-center justify-between gap-3 border-t border-border bg-secondary/50 px-6 py-4">
                    <p
                        className={
                            priceLabel(service) === 'Request a quote'
                                ? 'font-title text-title-md'
                                : 'font-title text-title-lg tabular-nums'
                        }
                    >
                        {priceLabel(service)}
                    </p>
                    <Link
                        href={`/services/${service.id}`}
                        className="inline-flex shrink-0 items-center gap-1.5 font-label text-label-lg whitespace-nowrap text-primary hover:underline"
                    >
                        View details
                        <ArrowRight aria-hidden="true" className="size-4" />
                    </Link>
                </CardFooter>
            </div>
        </Card>
    );
}
