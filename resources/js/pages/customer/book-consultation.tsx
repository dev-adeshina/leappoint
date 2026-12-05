import { Form, Head, Link, usePage } from '@inertiajs/react';
import { ArrowLeft, CheckCircle2, Clock3, Info } from 'lucide-react';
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
import { Spinner } from '@/components/ui/spinner';
import { cn } from '@/lib/utils';
import { formatMoney } from '@/types/marketplace';
import type { ConsultationSlot, ConsultationType } from '@/types/marketplace';

function successCopy(
    status: string | null,
    isFree: boolean,
): { title: string; detail: string } {
    if (status === 'confirmed') {
        return {
            title: 'Consultation confirmed',
            detail: 'This free consultation is auto-confirmed by the provider’s settings. You will find it in your appointments.',
        };
    }

    if (status === 'awaiting_payment') {
        return {
            title: 'Time held — awaiting payment',
            detail: 'Paid consultations are only confirmed after successful payment. Payments are connected in Phase 2, so this hold is a prototype.',
        };
    }

    return {
        title: isFree ? 'Consultation requested' : 'Consultation requested',
        detail: 'The provider still needs to confirm — you will see the actual status in your appointments.',
    };
}

export default function BookConsultation({
    consultation,
    slots,
}: {
    consultation: ConsultationType;
    slots: ConsultationSlot[];
}) {
    const { url } = usePage();
    const params = new URLSearchParams(url.split('?')[1] ?? '');
    const bookedReference = params.get('booked');
    const bookedStatus = params.get('status');
    const [selectedSlotId, setSelectedSlotId] = useState<string | null>(null);

    const selectedSlot = slots.find((slot) => slot.id === selectedSlotId);
    const priceLabel = consultation.isFree
        ? 'Free'
        : formatMoney(consultation.price ?? 0, consultation.currency);
    const success = bookedReference
        ? successCopy(bookedStatus, consultation.isFree)
        : null;

    return (
        <>
            <Head title={`Book — ${consultation.title}`} />
            <div className="flex flex-col gap-6">
                <Link
                    href={`/providers/${consultation.providerId}`}
                    className="inline-flex w-fit items-center gap-1.5 text-sm font-medium text-muted-foreground hover:text-foreground"
                >
                    <ArrowLeft aria-hidden="true" className="size-4" />
                    Back to {consultation.providerName}
                </Link>

                <PageHeader
                    title={consultation.title}
                    description={consultation.description}
                    actions={
                        <StatusBadge
                            status={
                                consultation.isFree
                                    ? 'approved'
                                    : 'awaiting_payment'
                            }
                            label={consultation.isFree ? 'Free' : 'Paid'}
                        />
                    }
                />

                {success ? (
                    <Card className="py-0">
                        <CardContent className="flex flex-col items-start gap-3 px-6 py-8">
                            <p className="flex items-center gap-2 text-lg font-semibold text-emerald-700 dark:text-emerald-300">
                                <CheckCircle2
                                    aria-hidden="true"
                                    className="size-6 shrink-0"
                                />
                                {success.title}
                            </p>
                            <p className="max-w-2xl text-sm text-pretty text-muted-foreground">
                                {consultation.title} with{' '}
                                {consultation.providerName} · reference{' '}
                                <strong className="text-foreground">
                                    {bookedReference}
                                </strong>
                                . {success.detail}
                            </p>
                            <div className="flex flex-wrap gap-2 pt-1">
                                <Button asChild>
                                    <Link href="/customer/appointments">
                                        View my appointments
                                    </Link>
                                </Button>
                                <Button variant="outline" asChild>
                                    <Link href="/customer/messages">
                                        Message provider
                                    </Link>
                                </Button>
                            </div>
                        </CardContent>
                    </Card>
                ) : (
                    <Form
                        action={`/customer/appointments/book/${consultation.id}`}
                        method="post"
                        disableWhileProcessing
                    >
                        {({ processing, errors }) => (
                            <div className="grid items-start gap-6 lg:grid-cols-[1.618fr_1fr]">
                                <Card className="py-0">
                                    <CardHeader className="gap-1 px-5 pt-5 pb-2">
                                        <CardTitle>Choose a time</CardTitle>
                                        <CardDescription>
                                            Times are shown in the provider
                                            timezone ({consultation.timezone}).
                                            Booked slots cannot be selected.
                                        </CardDescription>
                                    </CardHeader>
                                    <CardContent className="flex flex-col gap-5 px-5 pb-6">
                                        {slots.length > 0 ? (
                                            [
                                                ...new Set(
                                                    slots.map(
                                                        (slot) =>
                                                            slot.startsAtLabel,
                                                    ),
                                                ),
                                            ].map((day) => (
                                                <fieldset key={day}>
                                                    <legend className="text-sm font-semibold">
                                                        {day}
                                                    </legend>
                                                    <div className="mt-2 flex flex-wrap gap-2">
                                                        {slots
                                                            .filter(
                                                                (slot) =>
                                                                    slot.startsAtLabel ===
                                                                    day,
                                                            )
                                                            .map((slot) => (
                                                                <button
                                                                    key={
                                                                        slot.id
                                                                    }
                                                                    type="button"
                                                                    disabled={
                                                                        !slot.isAvailable
                                                                    }
                                                                    aria-pressed={
                                                                        selectedSlotId ===
                                                                        slot.id
                                                                    }
                                                                    onClick={() =>
                                                                        setSelectedSlotId(
                                                                            slot.id,
                                                                        )
                                                                    }
                                                                    className={cn(
                                                                        'rounded-lg border px-4 py-2 text-sm font-medium transition-colors',
                                                                        selectedSlotId ===
                                                                            slot.id
                                                                            ? 'border-[#1C1B17] bg-[#1C1B17] text-white'
                                                                            : slot.isAvailable
                                                                              ? 'hover:border-[#1C1B17]/60'
                                                                              : 'cursor-not-allowed bg-muted/60 text-muted-foreground line-through',
                                                                    )}
                                                                >
                                                                    {
                                                                        slot.startsAtTimeLabel
                                                                    }
                                                                    {!slot.isAvailable ? (
                                                                        <span className="sr-only">
                                                                            {' '}
                                                                            (already
                                                                            booked)
                                                                        </span>
                                                                    ) : null}
                                                                </button>
                                                            ))}
                                                    </div>
                                                </fieldset>
                                            ))
                                        ) : (
                                            <p className="text-sm text-muted-foreground">
                                                No times are currently published
                                                for this consultation.
                                            </p>
                                        )}

                                        <input
                                            type="hidden"
                                            name="slot"
                                            value={selectedSlotId ?? ''}
                                        />
                                        {errors.slot ? (
                                            <p
                                                role="alert"
                                                className="text-sm font-medium text-red-600 dark:text-red-400"
                                            >
                                                {errors.slot}
                                            </p>
                                        ) : null}

                                        <p className="flex items-start gap-2 rounded-xl border bg-[#FBFAF6] px-4 py-3 text-sm text-pretty text-muted-foreground">
                                            <Info
                                                aria-hidden="true"
                                                className="mt-0.5 size-4 shrink-0"
                                            />
                                            Cancellation and rescheduling follow
                                            the provider’s terms, shown before
                                            you confirm. Online consultations
                                            use an external meeting link — there
                                            is no built-in video in the MVP.
                                        </p>
                                    </CardContent>
                                </Card>

                                <aside className="flex flex-col gap-4 lg:sticky lg:top-24">
                                    <Card className="py-0">
                                        <CardHeader className="px-5 pt-5 pb-2">
                                            <CardTitle className="text-base">
                                                Summary
                                            </CardTitle>
                                        </CardHeader>
                                        <CardContent className="flex flex-col gap-3 px-5 pb-5 text-sm">
                                            <dl className="flex flex-col gap-2.5">
                                                <div className="flex justify-between gap-3">
                                                    <dt className="text-muted-foreground">
                                                        Provider
                                                    </dt>
                                                    <dd className="text-right font-medium">
                                                        {
                                                            consultation.providerName
                                                        }
                                                    </dd>
                                                </div>
                                                <div className="flex justify-between gap-3">
                                                    <dt className="text-muted-foreground">
                                                        Duration
                                                    </dt>
                                                    <dd className="flex items-center gap-1 font-medium">
                                                        <Clock3
                                                            aria-hidden="true"
                                                            className="size-3.5"
                                                        />
                                                        {
                                                            consultation.durationMinutes
                                                        }{' '}
                                                        min ·{' '}
                                                        {consultation.format.replace(
                                                            '_',
                                                            ' ',
                                                        )}
                                                    </dd>
                                                </div>
                                                <div className="flex justify-between gap-3">
                                                    <dt className="text-muted-foreground">
                                                        Price
                                                    </dt>
                                                    <dd className="font-medium">
                                                        {priceLabel}
                                                    </dd>
                                                </div>
                                                <div className="flex justify-between gap-3">
                                                    <dt className="text-muted-foreground">
                                                        Time
                                                    </dt>
                                                    <dd className="text-right font-medium">
                                                        {selectedSlot
                                                            ? `${selectedSlot.startsAtLabel}, ${selectedSlot.startsAtTimeLabel}`
                                                            : 'Not selected'}
                                                    </dd>
                                                </div>
                                            </dl>

                                            {!consultation.isFree ? (
                                                <p className="border-t pt-3 text-xs text-pretty text-muted-foreground">
                                                    Payment is not connected yet
                                                    (Phase 2). Booking now holds
                                                    the time as “awaiting
                                                    payment” — it is not
                                                    confirmed until payment
                                                    succeeds.
                                                </p>
                                            ) : null}

                                            <Button
                                                type="submit"
                                                disabled={
                                                    !selectedSlot || processing
                                                }
                                                className="mt-1 h-11 w-full"
                                            >
                                                {processing && <Spinner />}
                                                {selectedSlot
                                                    ? consultation.isFree
                                                        ? 'Request this time'
                                                        : 'Hold this time (awaiting payment)'
                                                    : 'Choose a time first'}
                                            </Button>
                                        </CardContent>
                                    </Card>
                                </aside>
                            </div>
                        )}
                    </Form>
                )}
            </div>
        </>
    );
}
