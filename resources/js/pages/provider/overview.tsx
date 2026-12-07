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
            description: 'Awaiting your response',
        },
        {
            label: 'Orders needing action',
            value: stats.ordersNeedingAction,
            href: '/provider/orders',
            icon: FolderOpen,
            description: 'In progress or waiting on customers',
        },
        {
            label: 'Upcoming appointments',
            value: stats.upcomingAppointments,
            href: '/provider/appointments',
            icon: CalendarDays,
            description: 'Confirmed, requested or awaiting payment',
        },
        {
            label: 'Unread messages',
            value: stats.unreadMessages,
            href: '/provider/messages',
            icon: Mail,
            description: 'In case-linked conversations',
        },
    ];

    return (
        <>
            <Head title="Provider overview" />
            <div className="flex flex-col gap-8">
                <PageHeader
                    variant="plain"
                    title="Provider overview"
                    description="Work that needs attention in your workspace. Internal notes stay private — customers only ever see customer-visible updates."
                    actions={
                        <>
                            <Button variant="outline" asChild>
                                <Link href="/provider/services">
                                    Manage services & profile
                                </Link>
                            </Button>
                            <Button asChild>
                                <Link href="/provider/inquiries">
                                    Review inquiries
                                </Link>
                            </Button>
                        </>
                    }
                />

                <StatPanel items={statItems} />

                <div className="grid items-start gap-6 lg:grid-cols-2">
                    <Card className="py-0">
                        <CardHeader className="gap-1.5 px-6 pt-6 pb-2">
                            <CardTitle className="flex items-center gap-2.5 text-base">
                                <Inbox
                                    aria-hidden="true"
                                    className="size-[18px] text-muted-foreground"
                                />
                                Latest inquiries
                            </CardTitle>
                            <CardDescription className="font-body text-[13px] leading-5 font-light">
                                Reply, ask a question, or send a quote.
                            </CardDescription>
                        </CardHeader>
                        <CardContent className="flex flex-col gap-4 px-6 pb-6">
                            {inquiries.length > 0 ? (
                                inquiries.map((inquiry) => (
                                    <div
                                        key={inquiry.id}
                                        className="flex flex-wrap items-center justify-between gap-x-4 gap-y-2 border-b pb-4 last:border-0 last:pb-0"
                                    >
                                        <div className="min-w-0">
                                            <p className="font-display text-sm leading-5 font-medium text-pretty">
                                                {inquiry.subject}
                                            </p>
                                            <p className="mt-0.5 font-body text-[13px] leading-5 font-light text-muted-foreground">
                                                {inquiry.customerName} ·{' '}
                                                {inquiry.reference} · Received{' '}
                                                {inquiry.createdAtLabel}
                                            </p>
                                        </div>
                                        <div className="flex shrink-0 items-center gap-2.5">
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
                                <p className="font-body text-sm font-light text-muted-foreground">
                                    No inquiries yet. New inquiries will appear
                                    here.
                                </p>
                            )}
                        </CardContent>
                    </Card>

                    <div className="flex flex-col gap-5">
                        <Card className="py-0">
                            <CardHeader className="px-6 pt-6 pb-2">
                                <CardTitle className="flex items-center gap-2.5 text-base">
                                    <CalendarDays
                                        aria-hidden="true"
                                        className="size-[18px] text-muted-foreground"
                                    />
                                    Upcoming appointments
                                </CardTitle>
                            </CardHeader>
                            <CardContent className="flex flex-col gap-4 px-6 pb-6">
                                {upcomingAppointments.length > 0 ? (
                                    upcomingAppointments.map((appointment) => (
                                        <div
                                            key={appointment.id}
                                            className="flex items-start justify-between gap-3"
                                        >
                                            <div className="min-w-0">
                                                <p className="font-display text-sm leading-5 font-medium text-pretty">
                                                    {
                                                        appointment.consultationTitle
                                                    }{' '}
                                                    — {appointment.customerName}
                                                </p>
                                                <p className="mt-0.5 font-body text-[13px] leading-5 font-light text-muted-foreground">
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
                                    <p className="font-body text-sm font-light text-muted-foreground">
                                        No upcoming appointments.
                                    </p>
                                )}
                            </CardContent>
                        </Card>

                        <div className="flex items-start gap-4 rounded-2xl border border-dashed border-border bg-card p-5">
                            <span className="flex size-9 shrink-0 items-center justify-center rounded-full border border-border bg-card text-muted-foreground">
                                <EyeOff
                                    aria-hidden="true"
                                    className="size-4"
                                />
                            </span>
                            <div className="min-w-0">
                                <p className="font-display text-sm leading-5 font-medium">
                                    Internal notes are never customer-visible
                                </p>
                                <p className="mt-1 font-body text-sm leading-6 font-light text-pretty text-muted-foreground">
                                    In the case workspace, internal notes are
                                    labelled “Internal — not visible to
                                    customer” and filtered on the server, so
                                    they cannot leak into the customer view.
                                </p>
                            </div>
                        </div>

                        <div className="flex flex-wrap items-center gap-x-4 gap-y-3 rounded-2xl border border-border bg-card p-5">
                            <span className="flex size-9 shrink-0 items-center justify-center rounded-full bg-muted text-muted-foreground">
                                <Mail aria-hidden="true" className="size-4" />
                            </span>
                            <p className="min-w-40 flex-1 font-body text-sm leading-5 font-normal">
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
