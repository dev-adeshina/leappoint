import { Head, Link, router } from '@inertiajs/react';
import { ArrowLeft } from 'lucide-react';
import { useState } from 'react';
import { ConfirmDialog } from '@/components/marketplace/confirm-dialog';
import { PageHeader } from '@/components/marketplace/page-header';
import { StatusBadge } from '@/components/marketplace/status-badge';
import { Button } from '@/components/ui/button';
import {
    Card,
    CardContent,
    CardDescription,
    CardHeader,
    CardTitle,
} from '@/components/ui/card';
import type { ProviderApplication } from '@/types/marketplace';

type ReviewAction = 'approved' | 'rejected' | 'info_requested';

const actionCopy: Record<
    ReviewAction,
    {
        title: string;
        description: string;
        confirmLabel: string;
        destructive: boolean;
        auditLine: string;
    }
> = {
    approved: {
        title: 'Approve this provider?',
        description:
            'The provider can complete and publish their public profile and listings. This decision is recorded in the audit log.',
        confirmLabel: 'Approve provider',
        destructive: false,
        auditLine: 'Support agent approved the provider.',
    },
    rejected: {
        title: 'Reject this application?',
        description:
            'The provider is not published. In the live product they are told the reason and given a route to reapply or request more information.',
        confirmLabel: 'Reject application',
        destructive: true,
        auditLine: 'Support agent rejected the application.',
    },
    info_requested: {
        title: 'Request more information?',
        description:
            'The application stays unpublished while the provider supplies the missing details. This is recorded in the audit log.',
        confirmLabel: 'Request information',
        destructive: false,
        auditLine: 'Support agent requested more information.',
    },
};

const publicProfileIds: Record<string, string> = {
    'Meridian Study Advisors': '1',
    'NorthBridge Travel & Visas': '2',
    'Atlas Tourism Consultants': '3',
};

export default function AdminProviderApplicationDetail({
    application,
}: {
    application: ProviderApplication;
}) {
    const [pendingAction, setPendingAction] = useState<ReviewAction | null>(
        null,
    );

    const details: { label: string; value: string }[] = [
        { label: 'Business / individual', value: application.businessName },
        { label: 'Provider type', value: application.providerTypeLabel },
        { label: 'Contact name', value: application.contactName },
        { label: 'Contact email', value: application.email },
        { label: 'Location', value: application.location },
        { label: 'Submitted', value: application.submittedAtLabel },
    ];

    const copy = pendingAction ? actionCopy[pendingAction] : null;
    const decided = application.status !== 'pending';
    const publicProfileId = publicProfileIds[application.businessName];

    return (
        <>
            <Head title={application.businessName} />
            <div className="flex flex-col gap-6">
                <Link
                    href="/admin/provider-applications"
                    className="inline-flex w-fit items-center gap-1.5 text-sm font-medium text-muted-foreground hover:text-foreground"
                >
                    <ArrowLeft aria-hidden="true" className="size-4" />
                    Back to applications
                </Link>

                <PageHeader
                    title={application.businessName}
                    description={`${application.providerTypeLabel} · Submitted ${application.submittedAtLabel}`}
                    actions={<StatusBadge status={application.status} />}
                />

                <div className="grid items-start gap-6 lg:grid-cols-[1.618fr_1fr]">
                    <div className="flex min-w-0 flex-col gap-6">
                        <Card className="py-0">
                            <CardHeader className="px-5 pt-5 pb-2">
                                <CardTitle className="text-base">
                                    Submitted details
                                </CardTitle>
                                <CardDescription>
                                    Exactly as submitted — this is what review
                                    is based on.
                                </CardDescription>
                            </CardHeader>
                            <CardContent className="px-5 pb-5">
                                <dl className="grid gap-3 sm:grid-cols-2">
                                    {details.map((detail) => (
                                        <div key={detail.label}>
                                            <dt className="text-xs text-muted-foreground">
                                                {detail.label}
                                            </dt>
                                            <dd className="font-medium text-pretty">
                                                {detail.value}
                                            </dd>
                                        </div>
                                    ))}
                                </dl>
                                <div className="mt-4 border-t pt-4">
                                    <p className="text-xs text-muted-foreground">
                                        Services summary
                                    </p>
                                    <p className="mt-1 text-sm text-pretty">
                                        {application.servicesSummary}
                                    </p>
                                </div>
                            </CardContent>
                        </Card>

                        <Card className="py-0">
                            <CardHeader className="px-5 pt-5 pb-2">
                                <CardTitle className="text-base">
                                    Audit trail
                                </CardTitle>
                            </CardHeader>
                            <CardContent className="flex flex-col gap-2 px-5 pb-5 text-sm">
                                <p>
                                    <span className="text-muted-foreground">
                                        {application.submittedAtLabel} ·
                                    </span>{' '}
                                    Applicant submitted the application.
                                </p>
                                {application.status === 'approved' ? (
                                    <p>
                                        <span className="text-muted-foreground">
                                            Review ·
                                        </span>{' '}
                                        {actionCopy.approved.auditLine}
                                    </p>
                                ) : application.status === 'rejected' ? (
                                    <p>
                                        <span className="text-muted-foreground">
                                            Review ·
                                        </span>{' '}
                                        {actionCopy.rejected.auditLine}
                                    </p>
                                ) : application.status === 'info_requested' ? (
                                    <p>
                                        <span className="text-muted-foreground">
                                            Review ·
                                        </span>{' '}
                                        {actionCopy.info_requested.auditLine}
                                    </p>
                                ) : (
                                    <p className="text-muted-foreground">
                                        No review decision recorded yet.
                                    </p>
                                )}
                            </CardContent>
                        </Card>
                    </div>

                    <aside className="flex flex-col gap-4 lg:sticky lg:top-24">
                        <Card className="py-0">
                            <CardHeader className="px-5 pt-5 pb-2">
                                <CardTitle className="text-base">
                                    Review decision
                                </CardTitle>
                                <CardDescription>
                                    Approval publishes the profile. Verification
                                    wording must only ever reflect checks
                                    actually performed — there is no official
                                    endorsement.
                                </CardDescription>
                            </CardHeader>
                            <CardContent className="flex flex-col gap-2 px-5 pb-5">
                                <Button
                                    type="button"
                                    onClick={() => setPendingAction('approved')}
                                    disabled={application.status === 'approved'}
                                >
                                    Approve provider
                                </Button>
                                <Button
                                    type="button"
                                    variant="outline"
                                    onClick={() =>
                                        setPendingAction('info_requested')
                                    }
                                >
                                    Request more information
                                </Button>
                                <Button
                                    type="button"
                                    variant="destructive"
                                    onClick={() => setPendingAction('rejected')}
                                    disabled={application.status === 'rejected'}
                                >
                                    Reject application
                                </Button>
                                {decided &&
                                application.status === 'approved' &&
                                publicProfileId ? (
                                    <Button variant="outline" asChild>
                                        <Link
                                            href={`/providers/${publicProfileId}`}
                                        >
                                            View public profile
                                        </Link>
                                    </Button>
                                ) : null}
                            </CardContent>
                        </Card>
                    </aside>
                </div>
            </div>

            {copy ? (
                <ConfirmDialog
                    open={pendingAction !== null}
                    onOpenChange={(open) => {
                        if (!open) {
                            setPendingAction(null);
                        }
                    }}
                    title={copy.title}
                    description={`${application.businessName}: ${copy.description}`}
                    confirmLabel={copy.confirmLabel}
                    destructive={copy.destructive}
                    onConfirm={() => {
                        if (pendingAction) {
                            router.post(
                                `/admin/provider-applications/${application.id}/review`,
                                { action: pendingAction },
                                { preserveState: true },
                            );
                        }
                    }}
                />
            ) : null}
        </>
    );
}
