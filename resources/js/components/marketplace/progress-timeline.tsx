import {
    AlertTriangle,
    Ban,
    CheckCircle2,
    Circle,
    CircleDot,
    Globe2,
    Hand,
    SkipForward,
} from 'lucide-react';
import type { LucideIcon } from 'lucide-react';
import { AttachmentList } from '@/components/marketplace/attachment-list';
import { StatusBadge } from '@/components/marketplace/status-badge';
import { cn } from '@/lib/utils';
import type { CaseMilestone, MilestoneState } from '@/types/marketplace';

const stateIcon: Record<MilestoneState, LucideIcon> = {
    completed: CheckCircle2,
    in_progress: CircleDot,
    waiting_for_you: Hand,
    waiting_external: Globe2,
    not_started: Circle,
    skipped: SkipForward,
    blocked: Ban,
};

const stateIconClasses: Record<MilestoneState, string> = {
    completed: 'text-emerald-600 dark:text-emerald-400',
    in_progress: 'text-blue-600 dark:text-blue-400',
    waiting_for_you: 'text-amber-600 dark:text-amber-400',
    waiting_external: 'text-violet-600 dark:text-violet-400',
    not_started: 'text-muted-foreground',
    skipped: 'text-muted-foreground',
    blocked: 'text-red-600 dark:text-red-400',
};

/**
 * Vertical case tracker (spec §7.7). Renders only the milestones it is
 * given — callers must filter out internal milestones for customers.
 */
export function ProgressTimeline({
    milestones,
    className,
}: {
    milestones: CaseMilestone[];
    className?: string;
}) {
    if (milestones.length === 0) {
        return (
            <p className="text-sm text-muted-foreground">
                No progress steps have been added yet.
            </p>
        );
    }

    return (
        <ol className={cn('relative flex flex-col gap-6', className)}>
            {milestones.map((milestone, index) => {
                const Icon = stateIcon[milestone.state];
                const isInternal = milestone.visibility === 'internal';

                return (
                    <li
                        key={milestone.id}
                        className="relative flex gap-3 sm:gap-4"
                        aria-current={
                            milestone.state === 'in_progress' ||
                            milestone.state === 'waiting_for_you'
                                ? 'step'
                                : undefined
                        }
                    >
                        {index < milestones.length - 1 ? (
                            <span
                                aria-hidden="true"
                                className="absolute top-7 left-[11px] h-[calc(100%-12px)] w-px bg-border"
                            />
                        ) : null}
                        <span className="relative z-10 flex size-6 shrink-0 items-center justify-center rounded-full bg-card">
                            <Icon
                                aria-hidden="true"
                                className={cn(
                                    'size-5',
                                    stateIconClasses[milestone.state],
                                )}
                            />
                        </span>
                        <div className="min-w-0 pb-1">
                            <div className="flex flex-wrap items-center gap-2">
                                <h3 className="font-medium text-pretty">
                                    {milestone.name}
                                </h3>
                                <StatusBadge status={milestone.state} />
                                {isInternal ? (
                                    <span className="inline-flex items-center gap-1 rounded-full border border-dashed px-2.5 py-0.5 text-xs font-medium">
                                        Internal — not visible to customer
                                    </span>
                                ) : null}
                            </div>
                            <p className="mt-1 text-sm text-pretty text-muted-foreground">
                                {milestone.description}
                            </p>
                            <p className="mt-1 text-xs text-muted-foreground">
                                {milestone.responsibleParty}
                                {milestone.dueEstimate
                                    ? ` · ${milestone.dueEstimate}`
                                    : ''}
                                {milestone.updatedAt !== '—'
                                    ? ` · Updated ${milestone.updatedAt} by ${milestone.updatedBy}`
                                    : ''}
                            </p>
                            <div className="mt-2">
                                <AttachmentList
                                    attachments={milestone.attachments ?? []}
                                />
                            </div>
                            {milestone.customerActionRequired ? (
                                <p className="mt-2 flex items-start gap-2 rounded-lg border border-amber-200 bg-amber-50 px-3 py-2 text-sm text-amber-900 dark:border-amber-900 dark:bg-amber-950 dark:text-amber-200">
                                    <AlertTriangle
                                        aria-hidden="true"
                                        className="mt-0.5 size-4 shrink-0"
                                    />
                                    <span>
                                        <strong>Action needed:</strong>{' '}
                                        {milestone.customerActionRequired}
                                    </span>
                                </p>
                            ) : null}
                        </div>
                    </li>
                );
            })}
        </ol>
    );
}
