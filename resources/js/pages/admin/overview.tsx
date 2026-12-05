import { Head, Link } from '@inertiajs/react';
import {
    ArrowRight,
    ClipboardList,
    LifeBuoy,
    ListChecks,
    ScrollText,
} from 'lucide-react';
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
            <div className="flex flex-col gap-6">
                <PageHeader
                    title="Admin overview"
                    description="Platform queues first. Access to customer conversations is limited to authorised support work and is audited."
                />

                <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
                    <StatCard
                        label="Provider applications pending"
                        value={stats.pendingApplications}
                        icon={ClipboardList}
                        href="/admin/provider-applications"
                        iconClasses="bg-bauhaus-blue"
                    />
                    <StatCard
                        label="Support cases needing action"
                        value={stats.openSupportCases}
                        icon={LifeBuoy}
                        href="/admin/support"
                        iconClasses="bg-bauhaus-red"
                    />
                    <StatCard
                        label="Approved providers"
                        value={stats.approvedProviders}
                        icon={ScrollText}
                        href="/admin/providers"
                        iconClasses="bg-[#7A5C00]"
                    />
                    <StatCard
                        label="Workflow templates"
                        value={stats.workflowTemplates}
                        icon={ListChecks}
                        href="/admin/workflow-templates"
                        iconClasses="bg-mid-teal"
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
                            {pendingApplications.length > 0 ? (
                                pendingApplications.map((application) => (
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
                                        <Button
                                            size="sm"
                                            variant="outline"
                                            className="w-fit"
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
                                <p className="text-sm text-muted-foreground">
                                    No applications are waiting for review.
                                </p>
                            )}
                        </CardContent>
                    </Card>

                    <Card className="py-0">
                        <CardHeader className="px-5 pt-5 pb-2">
                            <CardTitle className="text-base">
                                Support cases needing action
                            </CardTitle>
                        </CardHeader>
                        <CardContent className="flex flex-col gap-3 px-5 pb-5">
                            {openSupportCases.length > 0 ? (
                                openSupportCases.map((supportCase) => (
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
                                        <div className="flex items-center gap-2">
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
                                <p className="text-sm text-muted-foreground">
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
