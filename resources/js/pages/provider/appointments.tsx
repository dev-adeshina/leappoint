import { Form, Head, router } from '@inertiajs/react';
import { CalendarDays, Plus } from 'lucide-react';
import { useState } from 'react';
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
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Spinner } from '@/components/ui/spinner';
import { formatMoney } from '@/types/marketplace';
import type {
    Appointment,
    AppointmentStatus,
    ConsultationType,
} from '@/types/marketplace';

const inputClasses = 'h-11 rounded-lg bg-white';
const selectClasses =
    'border-input focus-visible:ring-ring h-11 w-full rounded-lg border bg-white px-3 text-sm shadow-sm outline-none focus-visible:ring-[3px]';
const textareaClasses =
    'border-input bg-white placeholder:text-muted-foreground focus-visible:ring-ring w-full rounded-lg border px-3 py-2 text-sm shadow-sm outline-none focus-visible:ring-[3px]';

interface AvailabilityRule {
    id: string;
    consultationTypeId: string;
    consultationTitle: string;
    dayLabel: string;
    startTime: string;
    endTime: string;
    timezone: string;
    isActive: boolean;
}

export default function ProviderAppointments({
    appointments,
    consultationTypes,
    availability,
    providerAccounts,
}: {
    appointments: Appointment[];
    consultationTypes: ConsultationType[];
    availability: AvailabilityRule[];
    providerAccounts: { id: string; name: string }[];
}) {
    const [showCreateForm, setShowCreateForm] = useState(false);

    const setAppointmentStatus = (id: string, status: AppointmentStatus) => {
        router.patch(
            `/provider/appointments/${id}`,
            { status },
            { preserveState: true },
        );
    };

    return (
        <>
            <Head title="Appointments" />
            <div className="flex flex-col gap-8">
                <PageHeader
                    title="Appointments"
                    description="Consultation bookings for your organisation. Paid consultations are only confirmed after successful payment (Phase 2)."
                />

                <section
                    aria-labelledby="provider-appointments"
                    className="flex flex-col gap-3"
                >
                    <h2 id="provider-appointments" className="font-semibold">
                        Bookings
                    </h2>
                    <div className="flex flex-col gap-3">
                        {appointments.length > 0 ? (
                            appointments.map((appointment) => (
                                <Card key={appointment.id} className="py-0">
                                    <CardContent className="flex flex-col gap-2 px-5 py-4">
                                        <div className="flex flex-wrap items-start justify-between gap-2">
                                            <div className="min-w-0">
                                                <p className="font-medium text-pretty">
                                                    {
                                                        appointment.consultationTitle
                                                    }{' '}
                                                    — {appointment.customerName}
                                                </p>
                                                <p className="flex items-center gap-1.5 text-sm text-muted-foreground">
                                                    <CalendarDays
                                                        aria-hidden="true"
                                                        className="size-4"
                                                    />
                                                    {appointment.startsAtLabel}{' '}
                                                    ({appointment.timezone}) ·{' '}
                                                    {
                                                        appointment.durationMinutes
                                                    }{' '}
                                                    min ·{' '}
                                                    {appointment.format.replace(
                                                        '_',
                                                        ' ',
                                                    )}
                                                </p>
                                            </div>
                                            <StatusBadge
                                                status={appointment.status}
                                            />
                                        </div>
                                        {(appointment.status === 'confirmed' ||
                                            appointment.status ===
                                                'requested') && (
                                            <div className="flex flex-wrap gap-2 border-t pt-3">
                                                <Button
                                                    size="sm"
                                                    onClick={() =>
                                                        setAppointmentStatus(
                                                            appointment.id,
                                                            'completed',
                                                        )
                                                    }
                                                >
                                                    Mark completed
                                                </Button>
                                                <Button
                                                    size="sm"
                                                    variant="outline"
                                                    onClick={() =>
                                                        setAppointmentStatus(
                                                            appointment.id,
                                                            'no_show',
                                                        )
                                                    }
                                                >
                                                    Mark no-show
                                                </Button>
                                                <Button
                                                    size="sm"
                                                    variant="ghost"
                                                    onClick={() =>
                                                        setAppointmentStatus(
                                                            appointment.id,
                                                            'cancelled',
                                                        )
                                                    }
                                                >
                                                    Cancel
                                                </Button>
                                            </div>
                                        )}
                                    </CardContent>
                                </Card>
                            ))
                        ) : (
                            <p className="text-sm text-muted-foreground">
                                No appointments yet. Published consultation
                                types will appear here with their bookings.
                            </p>
                        )}
                    </div>
                </section>

                <section
                    aria-labelledby="consultation-types"
                    className="flex flex-col gap-3"
                >
                    <div className="flex flex-wrap items-center justify-between gap-2">
                        <h2 id="consultation-types" className="font-semibold">
                            Consultation types
                        </h2>
                        <Button
                            type="button"
                            variant="outline"
                            size="sm"
                            onClick={() => setShowCreateForm((value) => !value)}
                            aria-expanded={showCreateForm}
                        >
                            <Plus aria-hidden="true" />
                            New consultation type
                        </Button>
                    </div>

                    {showCreateForm ? (
                        <Card className="py-0">
                            <CardContent className="px-5 py-5">
                                <Form
                                    action="/provider/appointments/consultation-types"
                                    method="post"
                                    disableWhileProcessing
                                    onSuccess={() => setShowCreateForm(false)}
                                    className="flex flex-col gap-4"
                                >
                                    {({ processing, errors }) => (
                                        <>
                                            <div className="grid gap-4 sm:grid-cols-2">
                                                <div className="grid gap-2">
                                                    <Label htmlFor="consult-account">
                                                        Provider account
                                                    </Label>
                                                    <select
                                                        id="consult-account"
                                                        name="providerAccountId"
                                                        required
                                                        className={
                                                            selectClasses
                                                        }
                                                        defaultValue={
                                                            providerAccounts[0]
                                                                ?.id
                                                        }
                                                    >
                                                        {providerAccounts.map(
                                                            (account) => (
                                                                <option
                                                                    key={
                                                                        account.id
                                                                    }
                                                                    value={
                                                                        account.id
                                                                    }
                                                                >
                                                                    {
                                                                        account.name
                                                                    }
                                                                </option>
                                                            ),
                                                        )}
                                                    </select>
                                                </div>
                                                <div className="grid gap-2">
                                                    <Label htmlFor="consult-title">
                                                        Title
                                                    </Label>
                                                    <Input
                                                        id="consult-title"
                                                        name="title"
                                                        required
                                                        placeholder="e.g. 60-minute strategy consultation"
                                                        className={inputClasses}
                                                        aria-invalid={Boolean(
                                                            errors.title,
                                                        )}
                                                    />
                                                    {errors.title ? (
                                                        <p
                                                            role="alert"
                                                            className="text-sm text-red-600 dark:text-red-400"
                                                        >
                                                            {errors.title}
                                                        </p>
                                                    ) : null}
                                                </div>
                                            </div>
                                            <div className="grid gap-4 sm:grid-cols-2">
                                                <div className="grid gap-2">
                                                    <Label htmlFor="consult-duration">
                                                        Duration (minutes)
                                                    </Label>
                                                    <Input
                                                        id="consult-duration"
                                                        name="duration"
                                                        type="number"
                                                        min="5"
                                                        step="5"
                                                        required
                                                        placeholder="60"
                                                        className={inputClasses}
                                                        aria-invalid={Boolean(
                                                            errors.duration,
                                                        )}
                                                    />
                                                    {errors.duration ? (
                                                        <p
                                                            role="alert"
                                                            className="text-sm text-red-600 dark:text-red-400"
                                                        >
                                                            {errors.duration}
                                                        </p>
                                                    ) : null}
                                                </div>
                                                <div className="grid gap-2">
                                                    <Label htmlFor="consult-format">
                                                        Format
                                                    </Label>
                                                    <select
                                                        id="consult-format"
                                                        name="format"
                                                        className={
                                                            selectClasses
                                                        }
                                                        defaultValue="online"
                                                    >
                                                        <option value="online">
                                                            Online
                                                        </option>
                                                        <option value="phone">
                                                            Phone
                                                        </option>
                                                        <option value="in_person">
                                                            In person
                                                        </option>
                                                    </select>
                                                </div>
                                            </div>
                                            <div className="grid gap-4 sm:grid-cols-3">
                                                <div className="grid gap-2">
                                                    <Label htmlFor="consult-price">
                                                        Price (GBP)
                                                    </Label>
                                                    <Input
                                                        id="consult-price"
                                                        name="price"
                                                        type="number"
                                                        min="0"
                                                        step="0.01"
                                                        placeholder="75"
                                                        className={inputClasses}
                                                        aria-invalid={Boolean(
                                                            errors.price,
                                                        )}
                                                    />
                                                    {errors.price ? (
                                                        <p
                                                            role="alert"
                                                            className="text-sm text-red-600 dark:text-red-400"
                                                        >
                                                            {errors.price}
                                                        </p>
                                                    ) : null}
                                                </div>
                                                <div className="grid gap-2">
                                                    <Label htmlFor="consult-timezone">
                                                        Timezone
                                                    </Label>
                                                    <Input
                                                        id="consult-timezone"
                                                        name="timezone"
                                                        defaultValue="Europe/London"
                                                        className={inputClasses}
                                                    />
                                                </div>
                                                <div className="grid gap-2">
                                                    <Label htmlFor="consult-free">
                                                        Cost
                                                    </Label>
                                                    <label className="flex h-11 items-center gap-2.5 text-sm">
                                                        <input
                                                            type="checkbox"
                                                            name="isFree"
                                                            value="1"
                                                            className="size-4 rounded accent-primary"
                                                        />
                                                        Free consultation
                                                    </label>
                                                </div>
                                            </div>
                                            <div className="grid gap-2">
                                                <Label htmlFor="consult-description">
                                                    Description
                                                </Label>
                                                <textarea
                                                    id="consult-description"
                                                    name="description"
                                                    rows={3}
                                                    placeholder="What is included, what to prepare…"
                                                    className={textareaClasses}
                                                />
                                            </div>
                                            <Button
                                                type="submit"
                                                disabled={processing}
                                                className="w-fit bg-bauhaus-blue text-white shadow-[3px_3px_0_0_var(--ink)] hover:bg-[#173FA8]"
                                            >
                                                {processing && <Spinner />}
                                                Add consultation type
                                            </Button>
                                        </>
                                    )}
                                </Form>
                            </CardContent>
                        </Card>
                    ) : null}

                    <div className="grid gap-4 md:grid-cols-2">
                        {consultationTypes.map((consultation) => (
                            <Card key={consultation.id} className="py-0">
                                <CardHeader className="gap-1 px-5 pt-5 pb-2">
                                    <div className="flex items-center justify-between gap-2">
                                        <CardTitle className="text-base text-pretty">
                                            {consultation.title}
                                        </CardTitle>
                                        <StatusBadge
                                            status={
                                                consultation.isFree
                                                    ? 'approved'
                                                    : 'awaiting_payment'
                                            }
                                            label={
                                                consultation.isFree
                                                    ? 'Free'
                                                    : 'Paid'
                                            }
                                        />
                                    </div>
                                    <CardDescription className="text-pretty">
                                        {consultation.description}
                                    </CardDescription>
                                </CardHeader>
                                <CardContent className="px-5 pb-5 text-sm">
                                    <p className="font-semibold">
                                        {consultation.isFree
                                            ? 'Free'
                                            : formatMoney(
                                                  consultation.price ?? 0,
                                                  consultation.currency,
                                              )}{' '}
                                        <span className="font-normal text-muted-foreground">
                                            · {consultation.durationMinutes} min
                                            ·{' '}
                                            {consultation.format.replace(
                                                '_',
                                                ' ',
                                            )}{' '}
                                            · {consultation.timezone}
                                        </span>
                                    </p>
                                    <p className="mt-1 text-xs text-muted-foreground">
                                        {consultation.providerName}
                                    </p>
                                </CardContent>
                            </Card>
                        ))}
                    </div>
                    {consultationTypes.length === 0 ? (
                        <p className="text-sm text-muted-foreground">
                            No consultation types yet — create your first one
                            above.
                        </p>
                    ) : null}
                </section>

                <section
                    aria-labelledby="availability"
                    className="flex flex-col gap-3"
                >
                    <h2 id="availability" className="font-semibold">
                        Availability
                    </h2>
                    <Card className="py-0">
                        <CardContent className="flex flex-col gap-2 px-5 py-4">
                            {availability.length > 0 ? (
                                availability.map((rule) => (
                                    <div
                                        key={rule.id}
                                        className="flex flex-wrap items-center justify-between gap-2 border-b py-2 text-sm last:border-0"
                                    >
                                        <span>
                                            {rule.dayLabel}, {rule.startTime}–
                                            {rule.endTime} ({rule.timezone}) —{' '}
                                            <span className="text-muted-foreground">
                                                {rule.consultationTitle}
                                            </span>
                                        </span>
                                        <StatusBadge
                                            status={
                                                rule.isActive
                                                    ? 'approved'
                                                    : 'cancelled'
                                            }
                                            label={
                                                rule.isActive
                                                    ? 'Active'
                                                    : 'Inactive'
                                            }
                                        />
                                    </div>
                                ))
                            ) : (
                                <p className="text-sm text-muted-foreground">
                                    No availability rules yet. Weekly rules
                                    appear here once configured; the server
                                    prevents double-booking.
                                </p>
                            )}
                            <p className="pt-2 text-xs text-pretty text-muted-foreground">
                                Lead time and buffers are configured per
                                consultation type; the server — not this screen
                                — prevents double-booking.
                            </p>
                        </CardContent>
                    </Card>
                </section>
            </div>
        </>
    );
}
