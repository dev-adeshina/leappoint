import { Head, Link } from '@inertiajs/react';
import { CalendarDays, EyeOff, FolderOpen, Inbox, Mail } from 'lucide-react';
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
import { mockAppointments, mockConversations, mockOrders } from '@/data/mock';

export default function ProviderOverview() {
    const inquiries = mockOrders.filter(
        (order) =>
            order.status === 'new_inquiry' ||
            order.status === 'awaiting_provider',
    );
    const ordersNeedingAction = mockOrders.filter(
        (order) =>
            order.status === 'in_progress' ||
            order.status === 'waiting_for_customer' ||
            order.status === 'quote_sent',
    );
    const upcoming = mockAppointments.filter(
        (appointment) =>
            appointment.status === 'confirmed' ||
            appointment.status === 'requested',
    );
    const unreadTotal = mockConversations.reduce(
        (total, conversation) => total + conversation.unreadCount,
        0,
    );

    const stats = [
        {
            label: 'New inquiries',
            value: inquiries.length,
            href: '/provider/inquiries',
            icon: Inbox,
            iconClasses: 'bg-bauhaus-blue',
        },
        {
            label: 'Orders needing action',
            value: ordersNeedingAction.length,
            href: '/provider/orders',
            icon: FolderOpen,
            iconClasses: 'bg-bauhaus-red',
        },
        {
            label: 'Upcoming appointments',
            value: upcoming.length,
            href: '/provider/appointments',
            icon: CalendarDays,
            iconClasses: 'bg-mid-teal',
        },
        {
            label: 'Unread messages',
            value: unreadTotal,
            href: '/provider/messages',
            icon: Mail,
            iconClasses: 'bg-[#1C1B17]',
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
                    {stats.map((stat) => (
                        <StatCard
                            key={stat.label}
                            label={stat.label}
                            value={stat.value}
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
                                Inquiries awaiting a response
                            </CardTitle>
                            <CardDescription>
                                Reply, ask a question, or send a quote.
                            </CardDescription>
                        </CardHeader>
                        <CardContent className="flex flex-col gap-3 px-5 pb-5">
                            {inquiries.length > 0 ? (
                                inquiries.map((order) => (
                                    <div
                                        key={order.id}
                                        className="flex flex-wrap items-center justify-between gap-2 border-b pb-3 last:border-0 last:pb-0"
                                    >
                                        <div className="min-w-0">
                                            <p className="text-sm font-medium text-pretty">
                                                {order.serviceName}
                                            </p>
                                            <p className="text-xs text-muted-foreground">
                                                {order.customerName} ·{' '}
                                                {order.orderNumber} · Received{' '}
                                                {order.createdAt}
                                            </p>
                                        </div>
                                        <StatusBadge status={order.status} />
                                    </div>
                                ))
                            ) : (
                                <p className="text-sm text-muted-foreground">
                                    No inquiries waiting. New inquiries will
                                    appear here.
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
                                {upcoming.map((appointment) => (
                                    <div
                                        key={appointment.id}
                                        className="flex items-start justify-between gap-3"
                                    >
                                        <div className="min-w-0">
                                            <p className="text-sm font-medium text-pretty">
                                                {appointment.consultationTitle}{' '}
                                                — {appointment.customerName}
                                            </p>
                                            <p className="text-xs text-muted-foreground">
                                                {appointment.startsAtLabel} (
                                                {appointment.timezone})
                                            </p>
                                        </div>
                                        <StatusBadge
                                            status={appointment.status}
                                        />
                                    </div>
                                ))}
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
                                    In the case workspace (Step 4), internal
                                    notes are labelled “Internal — not visible
                                    to customer” and filtered on the server, so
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
                                {unreadTotal} unread{' '}
                                {unreadTotal === 1 ? 'message' : 'messages'} in
                                case-linked conversations.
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
