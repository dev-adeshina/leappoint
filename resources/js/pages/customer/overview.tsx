import { Head, Link, usePage } from '@inertiajs/react';
import {
    AlertTriangle,
    ArrowRight,
    CalendarDays,
    FolderOpen,
    Inbox,
    Mail,
    Plane,
} from 'lucide-react';
import { useState } from 'react';
import { EmptyState } from '@/components/marketplace/empty-state';
import { PageHeader } from '@/components/marketplace/page-header';
import { ProgressTimeline } from '@/components/marketplace/progress-timeline';
import { StatCard } from '@/components/marketplace/stat-card';
import { StatusBadge } from '@/components/marketplace/status-badge';
import { Avatar, AvatarFallback } from '@/components/ui/avatar';
import { Button } from '@/components/ui/button';
import {
    Card,
    CardContent,
    CardDescription,
    CardHeader,
    CardTitle,
} from '@/components/ui/card';
import {
    Sheet,
    SheetContent,
    SheetDescription,
    SheetHeader,
    SheetTitle,
} from '@/components/ui/sheet';
import { cn } from '@/lib/utils';
import { formatMoney } from '@/types/marketplace';
import type { Appointment, ServiceOrder } from '@/types/marketplace';

function progressFor(order: ServiceOrder): number {
    const milestones = order.milestones;

    if (milestones.length === 0) {
        return 0;
    }

    const done = milestones.filter(
        (milestone) =>
            milestone.state === 'completed' || milestone.state === 'skipped',
    ).length;

    return Math.round((done / milestones.length) * 100);
}

function initials(name: string): string {
    return name
        .split(' ')
        .map((part) => part[0])
        .slice(0, 2)
        .join('')
        .toUpperCase();
}

const boardColumns: {
    id: string;
    title: string;
    statuses: ServiceOrder['status'][];
}[] = [
    {
        id: 'attention',
        title: 'Needs your attention',
        statuses: ['waiting_for_customer', 'new_inquiry', 'awaiting_provider'],
    },
    {
        id: 'progress',
        title: 'In progress',
        statuses: [
            'in_progress',
            'quote_sent',
            'awaiting_payment',
            'waiting_external',
        ],
    },
    { id: 'done', title: 'Completed', statuses: ['completed'] },
];

export default function CustomerOverview({
    stats,
    activeOrder,
    upcomingAppointments,
    orders,
}: {
    stats: {
        activeServices: number;
        actionNeeded: number;
        upcomingAppointments: number;
        unreadMessages: number;
    };
    activeOrder: ServiceOrder | null;
    upcomingAppointments: Appointment[];
    orders: ServiceOrder[];
}) {
    const { auth } = usePage().props;
    const [selectedOrder, setSelectedOrder] = useState<ServiceOrder | null>(
        null,
    );

    const firstName = auth?.user?.name?.split(' ')[0] ?? 'there';
    const actionMilestone = activeOrder?.milestones.find(
        (milestone) => milestone.state === 'waiting_for_you',
    );

    return (
        <>
            <Head title="Overview" />
            <div className="flex flex-col gap-6">
                <PageHeader
                    title={`Welcome back, ${firstName}`}
                    description="Here is what needs your attention across your services, appointments and messages."
                />

                {actionMilestone && activeOrder ? (
                    <div className="flex flex-col gap-3 rounded-2xl border border-amber-200 bg-amber-50 p-4 shadow-sm sm:flex-row sm:items-center dark:border-amber-900 dark:bg-amber-950">
                        <span className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-amber-500 text-white">
                            <AlertTriangle
                                aria-hidden="true"
                                className="size-5"
                            />
                        </span>
                        <div className="min-w-0 flex-1">
                            <p className="font-medium text-amber-950 dark:text-amber-100">
                                Action needed on {activeOrder.orderNumber}:{' '}
                                {actionMilestone.name}
                            </p>
                            <p className="text-sm text-amber-900 dark:text-amber-200">
                                {actionMilestone.customerActionRequired}
                            </p>
                        </div>
                        <Button size="sm" asChild>
                            <Link href={`/customer/orders/${activeOrder.id}`}>
                                Open case
                            </Link>
                        </Button>
                    </div>
                ) : null}

                <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
                    <StatCard
                        label="Active services"
                        value={stats.activeServices}
                        icon={FolderOpen}
                        href="/customer/orders"
                        iconClasses="bg-bauhaus-blue"
                    />
                    <StatCard
                        label="Action needed"
                        value={stats.actionNeeded}
                        description="Waiting for your information"
                        icon={AlertTriangle}
                        href="/customer/orders"
                        iconClasses="bg-bauhaus-red"
                    />
                    <StatCard
                        label="Upcoming appointments"
                        value={stats.upcomingAppointments}
                        icon={CalendarDays}
                        href="/customer/appointments"
                        iconClasses="bg-mid-teal"
                    />
                    <StatCard
                        label="Unread messages"
                        value={stats.unreadMessages}
                        icon={Mail}
                        href="/customer/messages"
                        iconClasses="bg-[#1C1B17]"
                    />
                </div>

                <div className="grid items-start gap-6 lg:grid-cols-[1.618fr_1fr]">
                    {activeOrder ? (
                        <Card className="py-0">
                            <CardHeader className="gap-1 px-5 pt-5 pb-2">
                                <div className="flex flex-wrap items-center justify-between gap-2">
                                    <CardTitle>Active service</CardTitle>
                                    <StatusBadge status={activeOrder.status} />
                                </div>
                                <CardDescription>
                                    {activeOrder.serviceName} ·{' '}
                                    {activeOrder.providerName} ·{' '}
                                    {activeOrder.orderNumber}
                                </CardDescription>
                            </CardHeader>
                            <CardContent className="px-5 pb-5">
                                <ProgressTimeline
                                    milestones={activeOrder.milestones}
                                />
                                <div className="mt-4 border-t pt-4">
                                    <Button variant="outline" size="sm" asChild>
                                        <Link
                                            href={`/customer/orders/${activeOrder.id}`}
                                        >
                                            Open full case
                                            <ArrowRight aria-hidden="true" />
                                        </Link>
                                    </Button>
                                </div>
                            </CardContent>
                        </Card>
                    ) : (
                        <EmptyState
                            icon={FolderOpen}
                            title="No active services yet"
                            description="When you inquire about or purchase a service, its progress tracker will appear here."
                            action={
                                <Button asChild>
                                    <Link href="/services">
                                        Browse services
                                    </Link>
                                </Button>
                            }
                        />
                    )}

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
                                                    }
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
                                <Button
                                    variant="outline"
                                    size="sm"
                                    className="w-fit"
                                    asChild
                                >
                                    <Link href="/customer/appointments">
                                        View appointments
                                    </Link>
                                </Button>
                            </CardContent>
                        </Card>

                        <Card className="py-0">
                            <CardContent className="px-5 py-4">
                                <EmptyState
                                    icon={Plane}
                                    title="No travel bookings yet"
                                    description="Search flights directly, or ask a provider to book on your behalf."
                                    action={
                                        <Button
                                            size="sm"
                                            variant="outline"
                                            asChild
                                        >
                                            <Link href="/flights">
                                                Search flights
                                            </Link>
                                        </Button>
                                    }
                                    className="border-0 px-0 py-1"
                                />
                            </CardContent>
                        </Card>
                    </div>
                </div>

                <section
                    aria-labelledby="orders-board"
                    className="flex flex-col gap-3"
                >
                    <div className="flex flex-wrap items-end justify-between gap-2">
                        <div>
                            <h2
                                id="orders-board"
                                className="text-lg font-semibold"
                            >
                                Your service orders
                            </h2>
                            <p className="text-sm text-muted-foreground">
                                Select an order to preview it without leaving
                                this page.
                            </p>
                        </div>
                        <span className="inline-flex items-center gap-1.5 text-xs text-muted-foreground">
                            <Inbox aria-hidden="true" className="size-3.5" />
                            {orders.length} orders
                        </span>
                    </div>

                    <div className="grid gap-4 md:grid-cols-3">
                        {boardColumns.map((column) => {
                            const columnOrders = orders.filter((order) =>
                                column.statuses.includes(order.status),
                            );

                            return (
                                <div
                                    key={column.id}
                                    className="flex min-h-40 flex-col gap-3 rounded-2xl border bg-muted/40 p-3"
                                >
                                    <h3 className="flex items-center justify-between px-1 text-sm font-semibold">
                                        <span className="flex items-center gap-2">
                                            <span
                                                aria-hidden="true"
                                                className={cn(
                                                    'size-2.5 rounded-full',
                                                    column.id === 'attention' &&
                                                        'bg-bauhaus-red',
                                                    column.id === 'progress' &&
                                                        'bg-bauhaus-yellow',
                                                    column.id === 'done' &&
                                                        'bg-mid-teal',
                                                )}
                                            />
                                            {column.title}
                                        </span>
                                        <span className="rounded-full border bg-background px-2 py-0.5 text-xs font-medium text-muted-foreground">
                                            {columnOrders.length}
                                        </span>
                                    </h3>
                                    {columnOrders.length > 0 ? (
                                        columnOrders.map((order) => {
                                            const progress = progressFor(order);

                                            return (
                                                <button
                                                    key={order.id}
                                                    type="button"
                                                    onClick={() =>
                                                        setSelectedOrder(order)
                                                    }
                                                    aria-label={`Preview order ${order.orderNumber}: ${order.serviceName}`}
                                                    className="rounded-xl border bg-card p-4 text-left shadow-sm transition-all hover:border-primary/40 hover:shadow-md focus-visible:ring-[3px] focus-visible:ring-ring focus-visible:outline-none"
                                                >
                                                    <StatusBadge
                                                        status={order.status}
                                                    />
                                                    <p className="mt-2 text-sm font-medium text-pretty">
                                                        {order.serviceName}
                                                    </p>
                                                    <p className="mt-1 flex items-center gap-1.5 text-xs text-muted-foreground">
                                                        <Avatar className="size-5">
                                                            <AvatarFallback className="bg-bauhaus-blue text-[9px] font-semibold text-white">
                                                                {initials(
                                                                    order.providerName,
                                                                )}
                                                            </AvatarFallback>
                                                        </Avatar>
                                                        {order.providerName}
                                                    </p>
                                                    <div className="mt-3">
                                                        <div className="flex items-center justify-between text-xs">
                                                            <span className="text-muted-foreground">
                                                                Progress
                                                            </span>
                                                            <span className="font-medium">
                                                                {progress}%
                                                            </span>
                                                        </div>
                                                        <div
                                                            role="progressbar"
                                                            aria-valuenow={
                                                                progress
                                                            }
                                                            aria-valuemin={0}
                                                            aria-valuemax={100}
                                                            aria-label={`${progress}% complete`}
                                                            className="mt-1 h-1.5 overflow-hidden rounded-full bg-muted"
                                                        >
                                                            <div
                                                                className="h-full rounded-full bg-primary transition-[width]"
                                                                style={{
                                                                    width: `${progress}%`,
                                                                }}
                                                            />
                                                        </div>
                                                    </div>
                                                    <p className="mt-2 text-xs text-muted-foreground">
                                                        {order.orderNumber} ·
                                                        Started{' '}
                                                        {order.createdAt}
                                                    </p>
                                                </button>
                                            );
                                        })
                                    ) : (
                                        <p className="px-1 text-sm text-muted-foreground">
                                            Nothing here right now.
                                        </p>
                                    )}
                                </div>
                            );
                        })}
                    </div>
                </section>
            </div>

            <Sheet
                open={selectedOrder !== null}
                onOpenChange={(open) => {
                    if (!open) {
                        setSelectedOrder(null);
                    }
                }}
            >
                <SheetContent className="overflow-y-auto sm:max-w-md">
                    {selectedOrder ? (
                        <>
                            <SheetHeader>
                                <SheetTitle>
                                    {selectedOrder.orderNumber}
                                </SheetTitle>
                                <SheetDescription>
                                    {selectedOrder.serviceName}
                                </SheetDescription>
                            </SheetHeader>
                            <div className="flex flex-col gap-5 px-4 pb-6">
                                <div className="flex flex-wrap items-center gap-2">
                                    <StatusBadge
                                        status={selectedOrder.status}
                                    />
                                    <span className="text-xs text-muted-foreground">
                                        Started {selectedOrder.createdAt}
                                    </span>
                                </div>

                                <dl className="grid grid-cols-2 gap-3 text-sm">
                                    <div>
                                        <dt className="text-xs text-muted-foreground">
                                            Provider
                                        </dt>
                                        <dd className="font-medium text-pretty">
                                            {selectedOrder.providerName}
                                        </dd>
                                    </div>
                                    <div>
                                        <dt className="text-xs text-muted-foreground">
                                            Amount
                                        </dt>
                                        <dd className="font-medium">
                                            {selectedOrder.amount !== null
                                                ? formatMoney(
                                                      selectedOrder.amount,
                                                      selectedOrder.currency,
                                                  )
                                                : 'To be quoted'}
                                        </dd>
                                    </div>
                                </dl>

                                <div>
                                    <div className="flex items-center justify-between text-sm">
                                        <span className="font-medium">
                                            Case progress
                                        </span>
                                        <span className="text-muted-foreground">
                                            {progressFor(selectedOrder)}%
                                        </span>
                                    </div>
                                    <div
                                        role="progressbar"
                                        aria-valuenow={progressFor(
                                            selectedOrder,
                                        )}
                                        aria-valuemin={0}
                                        aria-valuemax={100}
                                        className="mt-1.5 h-2 overflow-hidden rounded-full bg-muted"
                                    >
                                        <div
                                            className="h-full rounded-full bg-primary"
                                            style={{
                                                width: `${progressFor(selectedOrder)}%`,
                                            }}
                                        />
                                    </div>
                                </div>

                                <div>
                                    <h3 className="mb-2 text-sm font-semibold">
                                        Milestones
                                    </h3>
                                    {selectedOrder.milestones.length > 0 ? (
                                        <ul className="flex flex-col gap-2">
                                            {selectedOrder.milestones.map(
                                                (milestone) => (
                                                    <li
                                                        key={milestone.id}
                                                        className="flex items-center justify-between gap-2 border-b pb-2 last:border-0"
                                                    >
                                                        <span className="text-sm text-pretty">
                                                            {milestone.name}
                                                        </span>
                                                        <StatusBadge
                                                            status={
                                                                milestone.state
                                                            }
                                                        />
                                                    </li>
                                                ),
                                            )}
                                        </ul>
                                    ) : (
                                        <p className="text-sm text-muted-foreground">
                                            No milestones have been added to
                                            this case yet.
                                        </p>
                                    )}
                                </div>

                                <div className="flex flex-col gap-2 border-t pt-4">
                                    <Button asChild>
                                        <Link
                                            href={`/customer/orders/${selectedOrder.id}`}
                                        >
                                            View full case
                                        </Link>
                                    </Button>
                                    <Button variant="outline" asChild>
                                        <Link href="/customer/messages">
                                            Open conversation
                                        </Link>
                                    </Button>
                                </div>
                            </div>
                        </>
                    ) : null}
                </SheetContent>
            </Sheet>
        </>
    );
}
