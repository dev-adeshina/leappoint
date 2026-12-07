import type { ReactNode } from 'react';
import { cn } from '@/lib/utils';

const barSegments = ['bg-bauhaus-red', 'bg-bauhaus-ochre', 'bg-bauhaus-blue'];

/** Page heading with a sharp Bauhaus tri-color rule (red / ochre / blue). */
export function PageHeader({
    title,
    description,
    actions,
    className,
}: {
    title: string;
    description?: string;
    actions?: ReactNode;
    className?: string;
}) {
    return (
        <div
            className={cn(
                'flex flex-wrap items-start justify-between gap-4',
                className,
            )}
        >
            <div className="flex min-w-0 items-stretch gap-3.5">
                <span
                    aria-hidden="true"
                    className="flex w-2 shrink-0 flex-col overflow-hidden rounded-sharp"
                >
                    {barSegments.map((segment) => (
                        <span key={segment} className={cn('flex-1', segment)} />
                    ))}
                </span>
                <div className="min-w-0 py-0.5">
                    <h1 className="font-headline text-2xl font-semibold tracking-tight text-balance sm:text-3xl">
                        {title}
                    </h1>
                    {description ? (
                        <p className="mt-1 max-w-2xl font-body text-sm text-pretty text-muted-foreground sm:text-base">
                            {description}
                        </p>
                    ) : null}
                </div>
            </div>
            {actions ? (
                <div className="flex flex-wrap items-center gap-2">
                    {actions}
                </div>
            ) : null}
        </div>
    );
}
