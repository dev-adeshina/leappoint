import { Link } from '@inertiajs/react';
import { ArrowRight } from 'lucide-react';
import type { LucideIcon } from 'lucide-react';
import { Card, CardContent } from '@/components/ui/card';

export interface StatItem {
    label: string;
    value: number | string;
    description?: string;
    icon: LucideIcon;
    href?: string;
    hrefLabel?: string;
}

function StatContent({
    label,
    value,
    description,
    icon: Icon,
    href,
    hrefLabel = 'Review',
}: StatItem) {
    return (
        <div className="px-6 py-5">
            <div className="flex items-center gap-2.5">
                <span className="flex size-8 shrink-0 items-center justify-center rounded-full bg-muted text-muted-foreground">
                    <Icon aria-hidden="true" className="size-4" />
                </span>
                <p className="min-w-0 truncate font-body text-[13px] leading-5 text-muted-foreground">
                    {label}
                </p>
            </div>
            <p className="mt-4 font-display text-[30px] leading-9 font-semibold tracking-[-0.01em] tabular-nums">
                {value}
            </p>
            {description ? (
                <p className="mt-1 font-body text-[13px] leading-5 font-light text-pretty text-muted-foreground">
                    {description}
                </p>
            ) : null}
            {href ? (
                <Link
                    href={href}
                    className="mt-3 inline-flex items-center gap-1 font-display text-[13px] font-medium text-foreground underline-offset-4 hover:underline"
                >
                    {hrefLabel}
                    <ArrowRight aria-hidden="true" className="size-3.5" />
                </Link>
            ) : null}
        </div>
    );
}

/**
 * Dashboard summary tile (reference design): small icon in a soft
 * neutral chip, Roboto label above a large Inter value, quiet
 * description and review link below. No saturated color fills.
 */
export function StatCard(props: StatItem) {
    return (
        <Card className="py-0 transition-colors hover:border-foreground/20">
            <CardContent className="px-0 py-0">
                <StatContent {...props} />
            </CardContent>
        </Card>
    );
}

/**
 * Cermo-style stat panel: all summary tiles inside one bordered card,
 * separated by hairline dividers (1px grid gaps over the border
 * color), instead of separate floating cards.
 */
export function StatPanel({ items }: { items: StatItem[] }) {
    return (
        <Card className="overflow-hidden py-0">
            <div className="grid gap-px bg-border sm:grid-cols-2 lg:grid-cols-4">
                {items.map((item) => (
                    <div key={item.label} className="bg-card">
                        <StatContent {...item} />
                    </div>
                ))}
            </div>
        </Card>
    );
}
