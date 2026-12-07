import { Head, Link } from '@inertiajs/react';
import {
    ArrowRight,
    ClipboardList,
    LifeBuoy,
    ListChecks,
    ScrollText,
} from 'lucide-react';
import { PageHeader } from '@/components/marketplace/page-header';
import { StatPanel } from '@/components/marketplace/stat-card';
import { StatusBadge } from '@/components/marketplace/status-badge';
import { Button } from '@/components/ui/button';
import {
    Card,
    CardContent,
    CardDescription,
    CardHeader,
    CardTitle,
} from '@/components/ui/card';
import type { ProviderApplication, SupportCase } from '@/types/marketplace';

interface AdminStats {
    pendingApplications: number;
    openSupportCases: number;
    approvedProviders: number;
    users: number;
    orders: number;
    workflowTemplates: number;
}

export default function AdminOverview({
    stats,
    pendingApplications,
    openSupportCases,
}: {
    stats: AdminStats;
    pendingApplications: ProviderApplication[];
    openSupportCases: SupportCase[];
}) {
    return (
        <>
            <Head title="Admin overview" />
            <div className="flex flex-col gap-8">
                <PageHeader
                    variant="plain"
                    title="Admin overview"
                    description="Platform queues first. Access to customer conversations is limited to authorised support work and is audited."
                    actions={
                        <>
                            <Button variant="outline" asChild>
                                <Link href="/admin/support">
                                    Support cases
                                </Link>
                            </Button>
                            <Button asChild>
                                <Link href="/admin/provider-applications">
                                    Review applications
                                </Link>
                            </Button>
                        </>
                    }
                />

                <StatPanel
                    items={[
                        {
                            label: 'Provider applications pending',
                            value: stats.pendingApplications,
                            icon: ClipboardList,
                            href: '/admin/provider-applications',
                        },
                        {
                            label: 'Support cases needing action',
                            value: stats.openSupportCases,
                            icon: LifeBuoy,
                            href: '/admin/support',
                        },
                        {
                            label: 'Approved providers',
                            value: stats.approvedProviders,
                            icon: ScrollText,
                            href: '/admin/providers',
                        },
                        {
                            label: 'Workflow templates',
                            value: stats.workflowTemplates,
                            icon: ListChecks,
                            href: '/admin/workflow-templates',
                        },
                    ]}
                />

                <div className="grid items-start gap-6 lg:grid-cols-2">
                    <Card className="py-0">
                        <CardHeader className="gap-1.5 px-6 pt-6 pb-2">
                            <CardTitle className="text-base">
                                Provider applications awaiting review
                            </CardTitle>
                            <CardDescription className="font-body text-[13px] leading-5 font-light">
                                Approve to publish a provider profile, or reject
                                with a recorded reason in the live product.
                            </CardDescription>
                        </CardHeader>
                        <CardContent className="flex flex-col gap-5 px-6 pb-6">
                            {pendingApplications.length > 0 ? (
                                pendingApplications.map((application) => (
                                    <div
                                        key={application.id}
                                        className="flex flex-col gap-2 border-b pb-5 last:border-0 last:pb-0"
                                    >
                                        <div className="flex flex-wrap items-center justify-between gap-2">
                                            <p className="font-display text-[15px] leading-6 font-medium text-pretty">
                                                {application.businessName}
                                            </p>
                                            <StatusBadge
                                                status={application.status}
                                            />
                                        </div>
                                        <p className="font-body text-[13px] leading-5 font-light text-pretty text-muted-foreground">
                                            {application.providerTypeLabel} ·{' '}
                                            {application.contactName} ·{' '}
                                            {application.location} · Submitted{' '}
                                            {application.submittedAtLabel}
                                        </p>
                                        <p className="font-body text-sm leading-6 font-light text-pretty">
                                            {application.servicesSummary}
                                        </p>
                                        <Button
                                            size="sm"
                                            variant="outline"
                                            className="mt-1 w-fit"
                                            asChild
                                        >
                                            <Link
                                                href={`/admin/provider-applications/${application.id}`}
                                            >
                                                Review application
                                                <ArrowRight aria-hidden="true" />
                                            </Link>
                                        </Button>
                                    </div>
                                ))
                            ) : (
                                <p className="font-body text-sm font-light text-muted-foreground">
                                    No applications are waiting for review.
                                </p>
                            )}
                        </CardContent>
                    </Card>

                    <Card className="py-0">
                        <CardHeader className="px-6 pt-6 pb-2">
                            <CardTitle className="text-base">
                                Support cases needing action
                            </CardTitle>
                        </CardHeader>
                        <CardContent className="flex flex-col gap-4 px-6 pb-6">
                            {openSupportCases.length > 0 ? (
                                openSupportCases.map((supportCase) => (
                                    <div
                                        key={supportCase.id}
                                        className="flex flex-wrap items-center justify-between gap-x-4 gap-y-2 border-b pb-4 last:border-0 last:pb-0"
                                    >
                                        <div className="min-w-0">
                                            <p className="font-display text-sm leading-5 font-medium text-pretty">
                                                {supportCase.subject}
                                            </p>
                                            <p className="mt-0.5 font-body text-[13px] leading-5 font-light text-muted-foreground">
                                                {supportCase.openedByName} ·{' '}
                                                {supportCase.relatedLabel} ·{' '}
                                                {supportCase.createdAtLabel}
                                            </p>
                                        </div>
                                        <div className="flex shrink-0 items-center gap-2.5">
                                            <StatusBadge
                                                status={supportCase.status}
                                            />
                                            <Button
                                                size="sm"
                                                variant="outline"
                                                asChild
                                            >
                                                <Link
                                                    href={`/admin/support/${supportCase.id}`}
                                                >
                                                    Open
                                                </Link>
                                            </Button>
                                        </div>
                                    </div>
                                ))
                            ) : (
                                <p className="font-body text-sm font-light text-muted-foreground">
                                    No open support cases.
                                </p>
                            )}
                        </CardContent>
                    </Card>
                </div>
            </div>
        </>
    );
}
