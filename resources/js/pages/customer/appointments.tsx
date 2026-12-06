import { Head, Link, router, usePage } from '@inertiajs/react';
import {
    CalendarDays,
    Clock3,
    MonitorSmartphone,
    Phone,
    UserRound,
} from 'lucide-react';
import { useState } from 'react';
import { ConfirmDialog } from '@/components/marketplace/confirm-dialog';
import { PageHeader } from '@/components/marketplace/page-header';
import { ReviewCard } from '@/components/marketplace/review-card';
import { ReviewForm } from '@/components/marketplace/review-form';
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
    const [confirmCancel, setConfirmCancel] = useState(false);
    const format = formatIcons[appointment.format];
    const FormatIcon = format.icon;
    const meetingReady =
        appointment.status === 'confirmed' && appointment.format === 'online';
    // Only ever render provider-supplied meeting details as a link when
    // they are http(s) URLs (defence in depth; the server validates too).
    const meetingUrl =
        appointment.meetingDetails &&
        /^https?:\/\//i.test(appointment.meetingDetails)
            ? appointment.meetingDetails
            : null;
    const canCancel = [
        'awaiting_payment',
        'requested',
        'confirmed',
        'rescheduling_requested',
    ].includes(appointment.status);
    const canReschedule = [
        'awaiting_payment',
        'requested',
        'confirmed',
    ].includes(appointment.status);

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
                        meetingUrl ? (
                            <Button size="sm" asChild>
                                <a
                                    href={meetingUrl}
                                    target="_blank"
                                    rel="noreferrer"
                                >
                                    Join meeting
                                </a>
                            </Button>
                        ) : (
                            <Button size="sm" disabled>
                                Meeting link will appear here
                            </Button>
                        )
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
                    {canReschedule ? (
                        <Button
                            size="sm"
                            variant="ghost"
                            onClick={() =>
                                router.post(
                                    `/customer/appointments/${appointment.id}/reschedule`,
                                    {},
                                    { preserveScroll: true },
                                )
                            }
                        >
                            Request reschedule
                        </Button>
                    ) : null}
                    {canCancel ? (
                        <>
                            <Button
                                size="sm"
                                variant="ghost"
                                className="text-destructive"
                                onClick={() => setConfirmCancel(true)}
                            >
                                Cancel
                            </Button>
                            <ConfirmDialog
                                open={confirmCancel}
                                onOpenChange={setConfirmCancel}
                                title="Cancel this appointment?"
                                description="The provider will be notified. Any payment is not refunded automatically — contact support if you need a refund."
                                confirmLabel="Cancel appointment"
                                destructive
                                onConfirm={() =>
                                    router.post(
                                        `/customer/appointments/${appointment.id}/cancel`,
                                        {},
                                        { preserveScroll: true },
                                    )
                                }
                            />
                        </>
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

                {appointment.canReview ? (
                    <div className="border-t pt-3">
                        <ReviewForm
                            reviewableType="appointment"
                            reviewableId={appointment.id}
                            title="Review this consultation"
                        />
                    </div>
                ) : null}

                {appointment.review ? (
                    <div className="border-t pt-3">
                        <ReviewCard review={appointment.review} />
                    </div>
                ) : null}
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
