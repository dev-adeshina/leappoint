import { cn } from '@/lib/utils';

type Tone = 'success' | 'warning' | 'info' | 'danger' | 'neutral' | 'external';

interface StatusMeta {
    label: string;
    tone: Tone;
}

/**
 * Single source for status wording/colour across orders, appointments,
 * milestones, applications and bookings (spec §12.5). Colour is always
 * paired with a text label — never colour alone.
 */
const statusMap: Record<string, StatusMeta> = {
    // Service orders
    new_inquiry: { label: 'New inquiry', tone: 'info' },
    awaiting_provider: { label: 'Awaiting provider response', tone: 'warning' },
    quote_sent: { label: 'Quote sent', tone: 'info' },
    awaiting_payment: { label: 'Awaiting payment', tone: 'warning' },
    in_progress: { label: 'In progress', tone: 'info' },
    waiting_for_customer: {
        label: 'Waiting for your information',
        tone: 'warning',
    },
    waiting_external: {
        label: 'Waiting for an external party',
        tone: 'external',
    },
    completed: { label: 'Completed', tone: 'success' },
    cancelled: { label: 'Cancelled', tone: 'danger' },
    disputed: { label: 'Disputed', tone: 'danger' },
    // Milestones
    not_started: { label: 'Not started', tone: 'neutral' },
    waiting_for_you: { label: 'Waiting for you', tone: 'warning' },
    skipped: { label: 'Skipped', tone: 'neutral' },
    blocked: { label: 'Blocked', tone: 'danger' },
    // Appointments
    requested: { label: 'Requested', tone: 'warning' },
    confirmed: { label: 'Confirmed', tone: 'success' },
    rescheduling_requested: {
        label: 'Rescheduling requested',
        tone: 'warning',
    },
    no_show: { label: 'No-show', tone: 'danger' },
    // Provider applications / support
    pending: { label: 'Pending review', tone: 'warning' },
    approved: { label: 'Approved', tone: 'success' },
    rejected: { label: 'Rejected', tone: 'danger' },
    published: { label: 'Published', tone: 'success' },
    recorded: { label: 'Recorded', tone: 'success' },
    reversed: { label: 'Reversed', tone: 'danger' },
    info_requested: { label: 'More information requested', tone: 'info' },
    open: { label: 'Open', tone: 'warning' },
    resolved: { label: 'Resolved', tone: 'success' },
    // Payments / admin (prototype)
    paid: { label: 'Paid', tone: 'success' },
    refunded: { label: 'Refunded', tone: 'neutral' },
    suspended: { label: 'Suspended', tone: 'danger' },
    invited: { label: 'Invited', tone: 'info' },
    active: { label: 'Active', tone: 'success' },
    // Bookings (prototype)
    pending_confirmation: { label: 'Pending confirmation', tone: 'warning' },
    'action-required': { label: 'Action required', tone: 'warning' },
    available: { label: 'Available', tone: 'info' },
    failed: { label: 'Failed', tone: 'danger' },
};

const toneClasses: Record<Tone, string> = {
    success:
        'border-emerald-200 bg-emerald-50 text-emerald-800 dark:border-emerald-900 dark:bg-emerald-950 dark:text-emerald-300',
    warning:
        'border-amber-200 bg-amber-50 text-amber-800 dark:border-amber-900 dark:bg-amber-950 dark:text-amber-300',
    info: 'border-blue-200 bg-blue-50 text-blue-800 dark:border-blue-900 dark:bg-blue-950 dark:text-blue-300',
    danger: 'border-red-200 bg-red-50 text-red-800 dark:border-red-900 dark:bg-red-950 dark:text-red-300',
    neutral:
        'border-gray-200 bg-gray-50 text-gray-700 dark:border-gray-700 dark:bg-gray-900 dark:text-gray-300',
    external:
        'border-violet-200 bg-violet-50 text-violet-800 dark:border-violet-900 dark:bg-violet-950 dark:text-violet-300',
};

const dotClasses: Record<Tone, string> = {
    success: 'bg-emerald-500',
    warning: 'bg-amber-500',
    info: 'bg-blue-500',
    danger: 'bg-red-500',
    neutral: 'bg-gray-400',
    external: 'bg-violet-500',
};

const paymentStatusLabels: Record<string, string> = {
    pending: 'Awaiting payment',
    paid: 'Paid',
    failed: 'Failed',
    refunded: 'Refunded',
};

export function getStatusLabel(status: string): string {
    return statusMap[status]?.label ?? status;
}

/** Payment records use `pending`, which the global map reserves for applications. */
export function getPaymentStatusLabel(status: string): string {
    return paymentStatusLabels[status] ?? getStatusLabel(status);
}

export function StatusBadge({
    status,
    label,
    className,
}: {
    status: string;
    label?: string;
    className?: string;
}) {
    const meta = statusMap[status];

    if (!meta) {
        return (
            <span
                className={cn(
                    'inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-xs font-medium',
                    toneClasses.neutral,
                    className,
                )}
            >
                {label ?? status}
            </span>
        );
    }

    return (
        <span
            className={cn(
                'inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-xs font-medium whitespace-nowrap',
                toneClasses[meta.tone],
                className,
            )}
        >
            <span
                aria-hidden="true"
                className={cn(
                    'size-1.5 shrink-0 rounded-full',
                    dotClasses[meta.tone],
                )}
            />
            {label ?? meta.label}
        </span>
    );
}
