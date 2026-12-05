import { Head, Link } from '@inertiajs/react';
import {
    ArrowRight,
    CalendarDays,
    EyeOff,
    FolderOpen,
    Inbox,
    Mail,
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
import type { Appointment, Inquiry } from '@/types/marketplace';

export default function ProviderOverview({
    stats,
    inquiries,
    upcomingAppointments,
}: {
    stats: {
        newInquiries: number;
        ordersNeedingAction: number;
        upcomingAppointments: number;
        unreadMessages: number;
    };
    inquiries: Inquiry[];
    upcomingAppointments: Appointment[];
}) {
    const statItems = [
        {
            label: 'New inquiries',
            value: stats.newInquiries,
            href: '/provider/inquiries',
            icon: Inbox,
            iconClasses: 'bg-bauhaus-blue',
            description: 'Awaiting your response',
        },
        {
            label: 'Orders needing action',
            value: stats.ordersNeedingAction,
            href: '/provider/orders',
            icon: FolderOpen,
            iconClasses: 'bg-bauhaus-red',
            description: 'In progress or waiting on customers',
        },
        {
            label: 'Upcoming appointments',
            value: stats.upcomingAppointments,
            href: '/provider/appointments',
            icon: CalendarDays,
            iconClasses: 'bg-mid-teal',
            description: 'Confirmed, requested or awaiting payment',
        },
        {
            label: 'Unread messages',
            value: stats.unreadMessages,
            href: '/provider/messages',
            icon: Mail,
            iconClasses: 'bg-[#1C1B17]',
            description: 'In case-linked conversations',
        },
    ];

    return (
        <>
            <Head title="Provider overview" />
            <div className="flex flex-col gap-6">
                <PageHeader
                    title="Provider overview"
                    description="Work that needs attention in your workspace. Internal notes stay private — customers only ever see customer-visible updates."
                    actions={
                        <Button variant="outline" asChild>
                            <Link href="/provider/services">
                                Manage services & profile
                            </Link>
                        </Button>
                    }
                />

                <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
                    {statItems.map((stat) => (
                        <StatCard
                            key={stat.label}
                            label={stat.label}
                            value={stat.value}
                            description={stat.description}
                            icon={stat.icon}
                            iconClasses={stat.iconClasses}
                            href={stat.href}
                        />
                    ))}
                </div>

                <div className="grid items-start gap-6 lg:grid-cols-2">
                    <Card className="py-0">
                        <CardHeader className="gap-1 px-5 pt-5 pb-2">
                            <CardTitle className="flex items-center gap-2 text-base">
                                <Inbox
                                    aria-hidden="true"
                                    className="size-4.5 text-primary"
                                />
                                Latest inquiries
                            </CardTitle>
                            <CardDescription>
                                Reply, ask a question, or send a quote.
                            </CardDescription>
                        </CardHeader>
                        <CardContent className="flex flex-col gap-3 px-5 pb-5">
                            {inquiries.length > 0 ? (
                                inquiries.map((inquiry) => (
                                    <div
                                        key={inquiry.id}
                                        className="flex flex-wrap items-center justify-between gap-2 border-b pb-3 last:border-0 last:pb-0"
                                    >
                                        <div className="min-w-0">
                                            <p className="text-sm font-medium text-pretty">
                                                {inquiry.subject}
                                            </p>
                                            <p className="text-xs text-muted-foreground">
                                                {inquiry.customerName} ·{' '}
                                                {inquiry.reference} · Received{' '}
                                                {inquiry.createdAtLabel}
                                            </p>
                                        </div>
                                        <div className="flex items-center gap-2">
                                            <StatusBadge
                                                status={inquiry.status}
                                            />
                                            <Button
                                                size="sm"
                                                variant="outline"
                                                asChild
                                            >
                                                <Link
                                                    href={`/provider/inquiries/${inquiry.id}`}
                                                >
                                                    Open
                                                    <ArrowRight aria-hidden="true" />
                                                </Link>
                                            </Button>
                                        </div>
                                    </div>
                                ))
                            ) : (
                                <p className="text-sm text-muted-foreground">
                                    No inquiries yet. New inquiries will appear
                                    here.
                                </p>
                            )}
                        </CardContent>
                    </Card>

                    <div className="flex flex-col gap-4">
                        <Card className="py-0">
                            <CardHeader className="px-5 pt-5 pb-2">
                                <CardTitle className="flex items-center gap-2 text-base">
                                    <CalendarDays
                                        aria-hidden="true"
                                        className="size-4.5 text-primary"
                                    />
                                    Upcoming appointments
                                </CardTitle>
                            </CardHeader>
                            <CardContent className="flex flex-col gap-3 px-5 pb-5">
                                {upcomingAppointments.length > 0 ? (
                                    upcomingAppointments.map((appointment) => (
                                        <div
                                            key={appointment.id}
                                            className="flex items-start justify-between gap-3"
                                        >
                                            <div className="min-w-0">
                                                <p className="text-sm font-medium text-pretty">
                                                    {
                                                        appointment.consultationTitle
                                                    }{' '}
                                                    — {appointment.customerName}
                                                </p>
                                                <p className="text-xs text-muted-foreground">
                                                    {appointment.startsAtLabel}{' '}
                                                    ({appointment.timezone})
                                                </p>
                                            </div>
                                            <StatusBadge
                                                status={appointment.status}
                                            />
                                        </div>
                                    ))
                                ) : (
                                    <p className="text-sm text-muted-foreground">
                                        No upcoming appointments.
                                    </p>
                                )}
                            </CardContent>
                        </Card>

                        <div className="flex items-start gap-3 rounded-xl border border-dashed p-4">
                            <EyeOff
                                aria-hidden="true"
                                className="mt-0.5 size-5 shrink-0 text-muted-foreground"
                            />
                            <div>
                                <p className="text-sm font-medium">
                                    Internal notes are never customer-visible
                                </p>
                                <p className="mt-0.5 text-sm text-pretty text-muted-foreground">
                                    In the case workspace, internal notes are
                                    labelled “Internal — not visible to
                                    customer” and filtered on the server, so
                                    they cannot leak into the customer view.
                                </p>
                            </div>
                        </div>

                        <div className="flex items-center gap-3 rounded-xl border p-4">
                            <Mail
                                aria-hidden="true"
                                className="size-5 shrink-0 text-primary"
                            />
                            <p className="flex-1 text-sm">
                                {stats.unreadMessages} unread{' '}
                                {stats.unreadMessages === 1
                                    ? 'message'
                                    : 'messages'}{' '}
                                in case-linked conversations.
                            </p>
                            <Button size="sm" variant="outline" asChild>
                                <Link href="/provider/messages">
                                    Open messages
                                </Link>
                            </Button>
                        </div>
                    </div>
                </div>
            </div>
        </>
    );
}
