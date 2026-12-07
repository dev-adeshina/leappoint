import { Link } from '@inertiajs/react';
import {
    ArrowRight,
    BadgeCheck,
    Globe2,
    Languages,
    MapPin,
} from 'lucide-react';
import {
    Card,
    CardContent,
    CardFooter,
    CardHeader,
} from '@/components/ui/card';
import { getServicesByProviderId } from '@/data/mock';
import type { Provider } from '@/types/marketplace';

function initials(name: string): string {
    return name
        .split(' ')
        .map((part) => part[0])
        .slice(0, 2)
        .join('')
        .toUpperCase();
}

/** Approved-provider summary card used on the providers index and home preview. */
export function ProviderCard({
    provider,
    listingsCount,
}: {
    provider: Provider;
    listingsCount?: number;
}) {
    const count = listingsCount ?? getServicesByProviderId(provider.id).length;
    return (
        <Card className="h-full gap-0 rounded-sharp border-border bg-card py-0 shadow-none transition-colors hover:border-primary">
            <div className="flex flex-1 flex-col">
                <CardHeader className="gap-4 px-6 pt-6 pb-3">
                    <div className="flex items-center justify-between gap-3">
                        <span
                            aria-hidden="true"
                            className="flex size-11 shrink-0 items-center justify-center rounded-sharp bg-obsidian font-mono text-mono-md text-chalk"
                        >
                            {initials(provider.name)}
                        </span>
                        <span className="inline-flex shrink-0 items-center gap-1 bg-verified-bg px-2.5 py-1 font-label text-label-md text-verified-ink">
                            <BadgeCheck
                                aria-hidden="true"
                                className="size-3.5"
                            />
                            Approved
                        </span>
                    </div>
                    <div className="flex flex-col">
                        <h3 className="font-title text-title-md text-pretty">
                            {provider.name}
                        </h3>
                        <span className="font-body text-body-sm text-muted-foreground">
                            {provider.typeLabel}
                        </span>
                    </div>
                </CardHeader>
                <CardContent className="flex-1 px-6 pb-6">
                    <p className="line-clamp-3 font-body text-body-md text-pretty text-muted-foreground">
                        {provider.description}
                    </p>
                    <ul className="flex flex-col gap-2 pt-4 font-body text-body-sm text-muted-foreground">
                        <li className="flex items-center gap-2">
                            <MapPin
                                aria-hidden="true"
                                className="size-4 shrink-0 text-foreground"
                            />
                            <span className="tabular-nums">
                                {provider.location} · {provider.hours}
                            </span>
                        </li>
                        <li className="flex items-center gap-2">
                            <Globe2
                                aria-hidden="true"
                                className="size-4 shrink-0 text-foreground"
                            />
                            <span className="truncate">
                                {provider.destinations.join(', ')}
                            </span>
                        </li>
                        <li className="flex items-center gap-2">
                            <Languages
                                aria-hidden="true"
                                className="size-4 shrink-0 text-foreground"
                            />
                            <span className="truncate">
                                {provider.languages.join(', ')}
                            </span>
                        </li>
                    </ul>
                </CardContent>
                <CardFooter className="mt-auto flex items-center justify-between gap-3 border-t border-border px-6 py-4">
                    <span className="font-mono text-mono-md text-muted-foreground tabular-nums">
                        {count} {count === 1 ? 'service' : 'services'} listed
                    </span>
                    <Link
                        href={`/providers/${provider.id}`}
                        className="inline-flex items-center gap-1.5 font-label text-label-lg text-primary hover:underline"
                    >
                        View profile
                        <ArrowRight aria-hidden="true" className="size-4" />
                    </Link>
                </CardFooter>
            </div>
        </Card>
    );
}
