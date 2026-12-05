import { Link } from '@inertiajs/react';
import {
    ArrowRight,
    Briefcase,
    Building2,
    Compass,
    Globe2,
    GraduationCap,
    Languages,
    Plane,
} from 'lucide-react';
import type { LucideIcon } from 'lucide-react';
import { AirplaneWatermark } from '@/components/marketplace/airplane-watermark';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import {
    Card,
    CardContent,
    CardFooter,
    CardHeader,
    CardTitle,
} from '@/components/ui/card';
import { cn } from '@/lib/utils';
import { formatMoney } from '@/types/marketplace';
import type { ServiceListing } from '@/types/marketplace';

interface CategoryVisual {
    icon: LucideIcon;
    /** Flat Bauhaus/mid-century colour block (no gradients). */
    blockClass: string;
    iconClass: string;
}

const categoryVisuals: Record<string, CategoryVisual> = {
    'Student visa': {
        icon: GraduationCap,
        blockClass: 'bg-bauhaus-blue',
        iconClass: 'text-white',
    },
    'Work visa': {
        icon: Briefcase,
        blockClass: 'bg-bauhaus-red',
        iconClass: 'text-white',
    },
    'Tourist visa': {
        icon: Plane,
        blockClass: 'bg-mid-teal',
        iconClass: 'text-white',
    },
    'Business visa': {
        icon: Building2,
        blockClass: 'bg-[#1C1B17]',
        iconClass: 'text-white',
    },
    'Travel services': {
        icon: Compass,
        blockClass: 'bg-bauhaus-yellow',
        iconClass: 'text-[#1C1B17]',
    },
};

const defaultVisual: CategoryVisual = {
    icon: Compass,
    blockClass: 'bg-bauhaus-blue',
    iconClass: 'text-white',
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

/** Public service listing card (spec §7.2). Flat Bauhaus colour block + geometric shapes; only real listing fields. */
export function ServiceCard({ service }: { service: ServiceListing }) {
    const visual = categoryVisuals[service.category] ?? defaultVisual;
    const VisualIcon = visual.icon;
    const watermarkClass =
        visual.blockClass === 'bg-bauhaus-yellow'
            ? 'text-[#1C1B17]/25'
            : 'text-white/25';

    return (
        <Card className="group gap-0 overflow-hidden py-0 transition-all duration-200 hover:-translate-y-0.5 hover:border-[#1C1B17]/50 hover:shadow-[6px_6px_0_0_var(--ink)]">
            <div
                aria-hidden="true"
                className={cn(
                    'relative h-24 overflow-hidden',
                    visual.blockClass,
                )}
            >
                <span className="absolute -top-8 -right-6 size-24 rounded-full border-2 border-white/30" />
                <span className="absolute -bottom-12 left-12 size-24 rounded-t-full bg-white/15" />
                <AirplaneWatermark
                    className={cn(
                        'absolute right-4 bottom-2 size-16 rotate-45',
                        watermarkClass,
                    )}
                />
                <VisualIcon
                    className={cn(
                        'absolute bottom-3 left-4 size-9 transition-transform duration-200 group-hover:scale-110',
                        visual.iconClass,
                    )}
                />
                <Badge className="absolute bottom-3 left-14 border-transparent bg-white/95 text-[#1C1B17] hover:bg-white">
                    {service.category}
                </Badge>
            </div>

            <CardHeader className="gap-2 px-5 pt-4 pb-2">
                <div className="flex items-center gap-2.5">
                    <span
                        aria-hidden="true"
                        className="flex size-8 shrink-0 items-center justify-center rounded-lg bg-[#1C1B17] text-xs font-semibold text-white"
                    >
                        {initials(service.providerName)}
                    </span>
                    <p className="min-w-0 leading-tight">
                        <span className="block truncate text-sm font-medium">
                            {service.providerName}
                        </span>
                        <span className="block text-xs text-muted-foreground">
                            {service.providerTypeLabel}
                        </span>
                    </p>
                </div>
                <CardTitle className="text-lg text-pretty">
                    {service.name}
                </CardTitle>
            </CardHeader>

            <CardContent className="flex flex-col gap-3 px-5 pb-4">
                <p className="line-clamp-2 text-sm text-pretty text-muted-foreground">
                    {service.shortDescription}
                </p>
                <ul className="flex flex-col gap-1.5 text-sm text-muted-foreground">
                    <li className="flex items-center gap-2">
                        <Globe2
                            aria-hidden="true"
                            className="size-4 shrink-0"
                        />
                        <span className="truncate">
                            {service.destinations.join(', ')}
                        </span>
                    </li>
                    <li className="flex items-center gap-2">
                        <Languages
                            aria-hidden="true"
                            className="size-4 shrink-0"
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

            <CardFooter className="mt-auto flex items-center justify-between gap-3 border-t px-5 py-4">
                <p className="font-semibold">{priceLabel(service)}</p>
                <Button size="sm" variant="outline" asChild>
                    <Link href={`/services/${service.id}`}>
                        View details
                        <ArrowRight aria-hidden="true" />
                    </Link>
                </Button>
            </CardFooter>
        </Card>
    );
}
