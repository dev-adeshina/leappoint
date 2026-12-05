import { Link } from '@inertiajs/react';
import { ArrowRight, Globe2, Languages, MapPin } from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import {
    Card,
    CardContent,
    CardDescription,
    CardFooter,
    CardHeader,
    CardTitle,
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
        <Card className="gap-0 py-0 transition-all duration-200 hover:-translate-y-0.5 hover:border-[#1C1B17]/50 hover:shadow-[6px_6px_0_0_var(--ink)]">
            <CardHeader className="gap-3 px-5 pt-5 pb-3">
                <div className="flex items-center gap-3">
                    <span
                        aria-hidden="true"
                        className="flex size-11 shrink-0 items-center justify-center rounded-lg bg-[#1C1B17] text-sm font-bold text-white"
                    >
                        {initials(provider.name)}
                    </span>
                    <div className="min-w-0">
                        <CardTitle className="text-lg text-pretty">
                            {provider.name}
                        </CardTitle>
                        <Badge variant="outline" className="mt-1 w-fit">
                            {provider.typeLabel}
                        </Badge>
                    </div>
                </div>
                <CardDescription className="line-clamp-2 text-pretty">
                    {provider.description}
                </CardDescription>
            </CardHeader>
            <CardContent className="px-5 pb-4">
                <ul className="flex flex-col gap-1.5 text-sm text-muted-foreground">
                    <li className="flex items-center gap-2">
                        <MapPin
                            aria-hidden="true"
                            className="size-4 shrink-0"
                        />
                        {provider.location} · {provider.hours}
                    </li>
                    <li className="flex items-center gap-2">
                        <Globe2
                            aria-hidden="true"
                            className="size-4 shrink-0"
                        />
                        <span className="truncate">
                            {provider.destinations.join(', ')}
                        </span>
                    </li>
                    <li className="flex items-center gap-2">
                        <Languages
                            aria-hidden="true"
                            className="size-4 shrink-0"
                        />
                        <span className="truncate">
                            {provider.languages.join(', ')}
                        </span>
                    </li>
                </ul>
            </CardContent>
            <CardFooter className="mt-auto flex items-center justify-between gap-3 border-t px-5 py-4">
                <span className="text-sm text-muted-foreground">
                    {count} services listed
                </span>
                <Button size="sm" variant="outline" asChild>
                    <Link href={`/providers/${provider.id}`}>
                        View profile
                        <ArrowRight aria-hidden="true" />
                    </Link>
                </Button>
            </CardFooter>
        </Card>
    );
}
