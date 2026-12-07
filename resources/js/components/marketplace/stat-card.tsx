import { Link } from '@inertiajs/react';
import { ArrowRight } from 'lucide-react';
import type { LucideIcon } from 'lucide-react';
import { Card, CardContent } from '@/components/ui/card';
import { cn } from '@/lib/utils';

/**
 * Dashboard summary tile with a flat Bauhaus color chip and hard offset
 * shadow. `iconClasses` is a flat background utility, e.g. `bg-bauhaus-blue`.
 */
export function StatCard({
    label,
    value,
    description,
    icon: Icon,
    iconClasses = 'bg-bauhaus-blue',
    href,
    hrefLabel = 'Review',
}: {
    label: string;
    value: number | string;
    description?: string;
    icon: LucideIcon;
    iconClasses?: string;
    href?: string;
    hrefLabel?: string;
}) {
    return (
        <Card className="py-0 transition-shadow hover:shadow-md">
            <CardContent className="flex items-start gap-3 px-5 py-4">
                <span
                    className={cn(
                        'flex size-10 shrink-0 items-center justify-center rounded-sharp text-white shadow-[3px_3px_0_0_var(--ink)]',
                        iconClasses,
                    )}
                >
                    <Icon aria-hidden="true" className="size-5" />
                </span>
                <div className="min-w-0 flex-1">
                    <p className="text-sm text-muted-foreground">{label}</p>
                    <p className="text-2xl leading-tight font-semibold">
                        {value}
                    </p>
                    {description ? (
                        <p className="mt-0.5 text-xs text-pretty text-muted-foreground">
                            {description}
                        </p>
                    ) : null}
                    {href ? (
                        <Link
                            href={href}
                            className="mt-1 inline-flex items-center gap-1 text-sm font-medium text-primary hover:underline"
                        >
                            {hrefLabel}
                            <ArrowRight
                                aria-hidden="true"
                                className="size-3.5"
                            />
                        </Link>
                    ) : null}
                </div>
            </CardContent>
        </Card>
    );
}
