import { Head } from '@inertiajs/react';
import {
    CheckCircle2,
    ClipboardList,
    LifeBuoy,
    ScrollText,
} from 'lucide-react';
import { useState } from 'react';
import { ConfirmDialog } from '@/components/marketplace/confirm-dialog';
import { PageHeader } from '@/components/marketplace/page-header';
import { StatCard } from '@/components/marketplace/stat-card';
import { StatusBadge } from '@/components/marketplace/status-badge';
import { Button } from '@/components/ui/button';
import {
    Card,
    CardContent,
    CardDescription,
    CardHeader,
    CardTitle,
} from '@/components/ui/card';
import {
    mockAuditEvents,
    mockProviderApplications,
    mockSupportCases,
} from '@/data/mock';
import type { ProviderApplication } from '@/types/marketplace';

type ReviewAction = 'approved' | 'rejected';

export default function AdminOverview() {
    const [applications, setApplications] = useState(mockProviderApplications);
    const [reviewTarget, setReviewTarget] =
        useState<ProviderApplication | null>(null);
    const [reviewAction, setReviewAction] = useState<ReviewAction>('approved');
    const [lastDecision, setLastDecision] = useState<string | null>(null);

    const pending = applications.filter((item) => item.status === 'pending');
    const openSupport = mockSupportCases.filter(
        (item) => item.status !== 'resolved',
    );

    const openReview = (
        application: ProviderApplication,
        action: ReviewAction,
    ) => {
        setReviewTarget(application);
        setReviewAction(action);
    };

    const confirmReview = () => {
        if (!reviewTarget) {
            return;
        }

        setApplications((current) =>
            current.map((item) =>
                item.id === reviewTarget.id
                    ? { ...item, status: reviewAction }
                    : item,
            ),
        );
        setLastDecision(
            `${reviewTarget.businessName} ${reviewAction === 'approved' ? 'approved' : 'rejected'} (prototype decision — an audit event would be recorded).`,
        );
        setReviewTarget(null);
    };

    return (
        <>
            <Head title="Admin overview" />
            <div className="flex flex-col gap-6">
                <PageHeader
                    title="Admin overview"
                    description="Platform queues first. Access to customer conversations is limited to authorised support work and is audited."
                />

                {lastDecision ? (
                    <p
                        role="status"
                        className="flex items-center gap-2 rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm text-emerald-900 dark:border-emerald-900 dark:bg-emerald-950 dark:text-emerald-200"
                    >
                        <CheckCircle2
                            aria-hidden="true"
                            className="size-4.5 shrink-0"
                        />
                        {lastDecision}
                    </p>
                ) : null}

                <div className="grid gap-4 sm:grid-cols-3">
                    <StatCard
                        label="Provider applications pending"
                        value={pending.length}
                        icon={ClipboardList}
                        href="/admin/provider-applications"
                        iconClasses="bg-bauhaus-blue"
                    />
                    <StatCard
                        label="Support cases needing action"
                        value={openSupport.length}
                        icon={LifeBuoy}
                        href="/admin/support"
                        iconClasses="bg-bauhaus-red"
                    />
                    <StatCard
                        label="Recent audit events"
                        value={mockAuditEvents.length}
                        icon={ScrollText}
                        href="/admin/audit"
                        iconClasses="bg-[#7A5C00]"
                    />
                </div>

                <div className="grid items-start gap-6 lg:grid-cols-2">
                    <Card className="py-0">
                        <CardHeader className="gap-1 px-5 pt-5 pb-2">
                            <CardTitle className="text-base">
                                Provider applications awaiting review
                            </CardTitle>
                            <CardDescription>
                                Approve to publish a provider profile, or reject
                                with a recorded reason in the live product.
                            </CardDescription>
                        </CardHeader>
                        <CardContent className="flex flex-col gap-4 px-5 pb-5">
                            {pending.length > 0 ? (
                                pending.map((application) => (
                                    <div
                                        key={application.id}
                                        className="flex flex-col gap-2 border-b pb-4 last:border-0 last:pb-0"
                                    >
                                        <div className="flex flex-wrap items-center justify-between gap-2">
                                            <p className="font-medium text-pretty">
                                                {application.businessName}
                                            </p>
                                            <StatusBadge
                                                status={application.status}
                                            />
                                        </div>
                                        <p className="text-sm text-pretty text-muted-foreground">
                                            {application.providerTypeLabel} ·{' '}
                                            {application.contactName} ·{' '}
                                            {application.location} · Submitted{' '}
                                            {application.submittedAtLabel}
                                        </p>
                                        <p className="text-sm text-pretty">
                                            {application.servicesSummary}
                                        </p>
                                        <div className="flex gap-2">
                                            <Button
                                                size="sm"
                                                onClick={() =>
                                                    openReview(
                                                        application,
                                                        'approved',
                                                    )
                                                }
                                            >
                                                Approve
                                            </Button>
                                            <Button
                                                size="sm"
                                                variant="destructive"
                                                onClick={() =>
                                                    openReview(
                                                        application,
                                                        'rejected',
                                                    )
                                                }
                                            >
                                                Reject
                                            </Button>
                                        </div>
                                    </div>
                                ))
                            ) : (
                                <p className="text-sm text-muted-foreground">
                                    No applications are waiting for review.
                                </p>
                            )}
                        </CardContent>
                    </Card>

                    <div className="flex flex-col gap-4">
                        <Card className="py-0">
                            <CardHeader className="px-5 pt-5 pb-2">
                                <CardTitle className="text-base">
                                    Support cases
                                </CardTitle>
                            </CardHeader>
                            <CardContent className="flex flex-col gap-3 px-5 pb-5">
                                {mockSupportCases.map((supportCase) => (
                                    <div
                                        key={supportCase.id}
                                        className="flex flex-wrap items-center justify-between gap-2 border-b pb-3 last:border-0 last:pb-0"
                                    >
                                        <div className="min-w-0">
                                            <p className="text-sm font-medium text-pretty">
                                                {supportCase.subject}
                                            </p>
                                            <p className="text-xs text-muted-foreground">
                                                {supportCase.openedByName} ·{' '}
                                                {supportCase.relatedLabel} ·{' '}
                                                {supportCase.createdAtLabel}
                                            </p>
                                        </div>
                                        <StatusBadge
                                            status={supportCase.status}
                                        />
                                    </div>
                                ))}
                            </CardContent>
                        </Card>

                        <Card className="py-0">
                            <CardHeader className="px-5 pt-5 pb-2">
                                <CardTitle className="text-base">
                                    Recent audit events
                                </CardTitle>
                            </CardHeader>
                            <CardContent className="flex flex-col gap-3 px-5 pb-5">
                                {mockAuditEvents.map((event) => (
                                    <div key={event.id} className="text-sm">
                                        <p className="font-medium text-pretty">
                                            {event.action}
                                        </p>
                                        <p className="text-xs text-muted-foreground">
                                            {event.subjectLabel} ·{' '}
                                            {event.actorName} ·{' '}
                                            {event.createdAtLabel}
                                        </p>
                                    </div>
                                ))}
                            </CardContent>
                        </Card>
                    </div>
                </div>
            </div>

            <ConfirmDialog
                open={reviewTarget !== null}
                onOpenChange={(open) => {
                    if (!open) {
                        setReviewTarget(null);
                    }
                }}
                title={
                    reviewAction === 'approved'
                        ? 'Approve this provider?'
                        : 'Reject this provider application?'
                }
                description={
                    reviewTarget
                        ? reviewAction === 'approved'
                            ? `${reviewTarget.businessName} will be able to complete its public profile and publish services. This decision is recorded in the audit log.`
                            : `${reviewTarget.businessName} will not be published. In the live product they are given the reason and a route to reapply or request more information.`
                        : ''
                }
                confirmLabel={
                    reviewAction === 'approved'
                        ? 'Approve provider'
                        : 'Reject application'
                }
                destructive={reviewAction === 'rejected'}
                onConfirm={confirmReview}
            />
        </>
    );
}
