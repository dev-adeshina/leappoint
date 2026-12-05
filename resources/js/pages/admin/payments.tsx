import { Head, router } from '@inertiajs/react';
import { Info } from 'lucide-react';
import { useState } from 'react';
import { ConfirmDialog } from '@/components/marketplace/confirm-dialog';
import { PageHeader } from '@/components/marketplace/page-header';
import {
    StatusBadge,
    getPaymentStatusLabel,
} from '@/components/marketplace/status-badge';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { formatMoney } from '@/types/marketplace';

interface PaymentRow {
    id: string;
    reference: string;
    payerName: string;
    payableLabel: string;
    amount: number;
    currency: string;
    status: string;
    gateway: string;
    gatewayLabel: string;
    createdAtLabel: string;
}

const gatewayLabels: Record<string, string> = {
    paystack: 'Paystack',
    flutterwave: 'Flutterwave',
    fake: 'Fake (local)',
};

export default function AdminPayments({
    payments,
}: {
    payments: PaymentRow[];
}) {
    const [refundTarget, setRefundTarget] = useState<PaymentRow | null>(null);
    const [refundError, setRefundError] = useState<string | null>(null);

    return (
        <>
            <Head title="Payments & refunds" />
            <div className="flex flex-col gap-6">
                <PageHeader
                    title="Payments & refunds"
                    description="Payment records for eligible services and paid consultations, processed through the configured gateway."
                />

                <p className="light-panel flex items-start gap-2 rounded-xl border bg-[#FBFAF6] px-4 py-3 text-sm text-pretty text-muted-foreground">
                    <Info
                        aria-hidden="true"
                        className="mt-0.5 size-4 shrink-0"
                    />
                    Success is only ever recorded from verified gateway
                    callbacks or server-side verification — never from a browser
                    redirect alone. Card details are never stored by Leappoint.
                    The commission rate comes from config; payouts are not yet
                    automated.
                </p>

                {refundError ? (
                    <p
                        role="alert"
                        className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm font-medium text-red-700 dark:border-red-900 dark:bg-red-950 dark:text-red-300"
                    >
                        {refundError}
                    </p>
                ) : null}

                <Card className="overflow-hidden py-0">
                    <div className="overflow-x-auto">
                        <table className="w-full min-w-[820px] text-left text-sm">
                            <thead>
                                <tr className="border-b text-xs tracking-wide text-muted-foreground uppercase">
                                    <th
                                        scope="col"
                                        className="px-5 py-3 font-semibold"
                                    >
                                        Reference
                                    </th>
                                    <th
                                        scope="col"
                                        className="px-5 py-3 font-semibold"
                                    >
                                        Payer
                                    </th>
                                    <th
                                        scope="col"
                                        className="px-5 py-3 font-semibold"
                                    >
                                        For
                                    </th>
                                    <th
                                        scope="col"
                                        className="px-5 py-3 font-semibold"
                                    >
                                        Amount
                                    </th>
                                    <th
                                        scope="col"
                                        className="px-5 py-3 font-semibold"
                                    >
                                        Gateway
                                    </th>
                                    <th
                                        scope="col"
                                        className="px-5 py-3 font-semibold"
                                    >
                                        Status
                                    </th>
                                    <th
                                        scope="col"
                                        className="px-5 py-3 font-semibold"
                                    >
                                        Action
                                    </th>
                                </tr>
                            </thead>
                            <tbody>
                                {payments.map((payment) => (
                                    <tr
                                        key={payment.id}
                                        className="border-b last:border-0"
                                    >
                                        <th
                                            scope="row"
                                            className="px-5 py-3.5 font-medium whitespace-nowrap"
                                        >
                                            {payment.reference}
                                            <span className="block text-xs font-normal text-muted-foreground">
                                                {payment.createdAtLabel}
                                            </span>
                                        </th>
                                        <td className="px-5 py-3.5">
                                            {payment.payerName}
                                        </td>
                                        <td className="px-5 py-3.5 text-pretty text-muted-foreground">
                                            {payment.payableLabel}
                                        </td>
                                        <td className="px-5 py-3.5 font-medium whitespace-nowrap">
                                            {formatMoney(
                                                payment.amount,
                                                payment.currency,
                                            )}
                                        </td>
                                        <td className="px-5 py-3.5 whitespace-nowrap text-muted-foreground">
                                            {gatewayLabels[payment.gateway] ??
                                                payment.gateway}
                                        </td>
                                        <td className="px-5 py-3.5">
                                            <StatusBadge
                                                status={payment.status}
                                                label={getPaymentStatusLabel(
                                                    payment.status,
                                                )}
                                            />
                                        </td>
                                        <td className="px-5 py-3.5">
                                            {payment.status === 'paid' ? (
                                                <Button
                                                    type="button"
                                                    size="sm"
                                                    variant="destructive"
                                                    onClick={() =>
                                                        setRefundTarget(payment)
                                                    }
                                                >
                                                    Refund
                                                </Button>
                                            ) : null}
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                    {payments.length === 0 ? (
                        <p className="px-5 py-8 text-center text-sm text-muted-foreground">
                            No payments yet. Paid consultations and accepted
                            quotes will create payment records here.
                        </p>
                    ) : null}
                </Card>
            </div>

            <ConfirmDialog
                open={refundTarget !== null}
                onOpenChange={(open) => {
                    if (!open) {
                        setRefundTarget(null);
                    }
                }}
                title="Refund this payment?"
                description={
                    refundTarget
                        ? `${refundTarget.reference} (${formatMoney(refundTarget.amount, refundTarget.currency)}) will be refunded in full through ${gatewayLabels[refundTarget.gateway] ?? refundTarget.gateway}. The linked booking/order is cancelled.`
                        : ''
                }
                confirmLabel="Refund in full"
                destructive
                onConfirm={() => {
                    if (refundTarget) {
                        router.post(
                            `/admin/payments/${refundTarget.id}/refund`,
                            {},
                            {
                                preserveState: true,
                                onSuccess: () => setRefundError(null),
                                onError: (errors) =>
                                    setRefundError(
                                        errors.payment ??
                                            'The refund could not be processed.',
                                    ),
                            },
                        );
                    }
                }}
            />
        </>
    );
}
