import type { LucideIcon } from 'lucide-react';
import type { ReactNode } from 'react';
import { AirplaneWatermark } from '@/components/marketplace/airplane-watermark';
import { cn } from '@/lib/utils';

export function EmptyState({
    icon: Icon,
    title,
    description,
    action,
    className,
}: {
    icon?: LucideIcon;
    title: string;
    description?: string;
    action?: ReactNode;
    className?: string;
}) {
    return (
        <div
            className={cn(
                'relative flex flex-col items-center gap-2 overflow-hidden rounded-2xl border border-dashed border-border bg-card px-6 py-10 text-center',
                className,
            )}
        >
            <AirplaneWatermark className="pointer-events-none absolute -right-6 -bottom-8 size-40 rotate-45 text-foreground opacity-[0.07]" />
            {Icon ? (
                <span className="relative mb-1 flex size-11 items-center justify-center rounded-full bg-muted text-muted-foreground">
                    <Icon aria-hidden="true" className="size-5" />
                </span>
            ) : null}
            <p className="relative font-display text-[15px] leading-6 font-medium">
                {title}
            </p>
            {description ? (
                <p className="relative max-w-sm font-body text-sm leading-6 font-light text-pretty text-muted-foreground">
                    {description}
                </p>
            ) : null}
            {action ? <div className="relative mt-3">{action}</div> : null}
        </div>
    );
}
