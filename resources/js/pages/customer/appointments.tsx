import { Head, Link, usePage } from '@inertiajs/react';
import {
    CalendarDays,
    Clock3,
    MonitorSmartphone,
    Phone,
    UserRound,
} from 'lucide-react';
import { PageHeader } from '@/components/marketplace/page-header';
import { StatusBadge } from '@/components/marketplace/status-badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import type { Appointment } from '@/types/marketplace';

const formatIcons: Record<
    Appointment['format'],
    { icon: typeof Phone; label: string }
> = {
    online: { icon: MonitorSmartphone, label: 'Online' },
    phone: { icon: Phone, label: 'Phone' },
    in_person: { icon: UserRound, label: 'In person' },
};

function AppointmentCard({ appointment }: { appointment: Appointment }) {
    const format = formatIcons[appointment.format];
    const FormatIcon = format.icon;
    const meetingReady =
        appointment.status === 'confirmed' && appointment.format === 'online';

    return (
        <Card className="py-0 transition-shadow hover:shadow-md">
            <CardContent className="flex flex-col gap-3 px-5 py-4">
                <div className="flex flex-wrap items-start justify-between gap-2">
                    <div className="min-w-0">
                        <p className="font-medium text-pretty">
                            {appointment.consultationTitle}
                        </p>
                        <p className="text-sm text-muted-foreground">
                            {appointment.providerName}
                        </p>
                    </div>
                    <StatusBadge status={appointment.status} />
                </div>

                <ul className="flex flex-wrap gap-x-4 gap-y-1.5 text-sm text-muted-foreground">
                    <li className="flex items-center gap-1.5">
                        <CalendarDays aria-hidden="true" className="size-4" />
                        {appointment.startsAtLabel} ({appointment.timezone})
                    </li>
                    <li className="flex items-center gap-1.5">
                        <Clock3 aria-hidden="true" className="size-4" />
                        {appointment.durationMinutes} minutes
                    </li>
                    <li className="flex items-center gap-1.5">
                        <FormatIcon aria-hidden="true" className="size-4" />
                        {format.label}
                    </li>
                </ul>

                <div className="flex flex-wrap items-center gap-2 border-t pt-3">
                    {meetingReady ? (
                        <Button size="sm" disabled>
                            Meeting link will appear here
                        </Button>
                    ) : appointment.status === 'awaiting_payment' ? (
                        appointment.paymentId ? (
                            <Button size="sm" asChild>
                                <a
                                    href={`/customer/payments/${appointment.paymentId}/checkout`}
                                >
                                    Pay now
                                </a>
                            </Button>
                        ) : (
                            <span className="text-sm text-muted-foreground">
                                Confirmed only after successful payment.
                            </span>
                        )
                    ) : null}
                    <Button
                        size="sm"
                        variant="outline"
                        className="ms-auto"
                        asChild
                    >
                        <Link href="/customer/messages">Message provider</Link>
                    </Button>
                </div>
            </CardContent>
        </Card>
    );
}

const upcomingStatuses: Appointment['status'][] = [
    'confirmed',
    'requested',
    'awaiting_payment',
    'rescheduling_requested',
];

export default function CustomerAppointments({
    appointments,
}: {
    appointments: Appointment[];
}) {
    const paymentError = (
        usePage().props.errors as { payment?: string } | undefined
    )?.payment;
    const upcoming = appointments.filter((appointment) =>
        upcomingStatuses.includes(appointment.status),
    );
    const past = appointments.filter(
        (appointment) => !upcomingStatuses.includes(appointment.status),
    );

    return (
        <>
            <Head title="Appointments" />
            <div className="flex flex-col gap-8">
                <PageHeader
                    title="Appointments"
                    description="Your consultations, with the provider timezone shown alongside your local time."
                    actions={
                        <Button asChild>
                            <Link href="/providers">Find a consultation</Link>
                        </Button>
                    }
                />

                {paymentError ? (
                    <p
                        role="alert"
                        className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm font-medium text-red-700 dark:border-red-900 dark:bg-red-950 dark:text-red-300"
                    >
                        {paymentError}
                    </p>
                ) : null}

                <section
                    aria-labelledby="upcoming-appointments"
                    className="flex flex-col gap-3"
                >
                    <h2 id="upcoming-appointments" className="font-semibold">
                        Upcoming
                    </h2>
                    {upcoming.length > 0 ? (
                        <div className="grid gap-4 lg:grid-cols-2">
                            {upcoming.map((appointment) => (
                                <AppointmentCard
                                    key={appointment.id}
                                    appointment={appointment}
                                />
                            ))}
                        </div>
                    ) : (
                        <p className="text-sm text-muted-foreground">
                            No upcoming appointments. Browse a provider profile
                            to book a free or paid consultation.
                        </p>
                    )}
                </section>

                <section
                    aria-labelledby="past-appointments"
                    className="flex flex-col gap-3"
                >
                    <h2 id="past-appointments" className="font-semibold">
                        Past & resolved
                    </h2>
                    {past.length > 0 ? (
                        <div className="grid gap-4 lg:grid-cols-2">
                            {past.map((appointment) => (
                                <AppointmentCard
                                    key={appointment.id}
                                    appointment={appointment}
                                />
                            ))}
                        </div>
                    ) : (
                        <p className="text-sm text-muted-foreground">
                            Completed, cancelled and missed appointments will
                            appear here.
                        </p>
                    )}
                </section>
            </div>
        </>
    );
}
