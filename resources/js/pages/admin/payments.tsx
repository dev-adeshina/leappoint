import { Head } from '@inertiajs/react';
import { Info } from 'lucide-react';
import { PageHeader } from '@/components/marketplace/page-header';
import { StatusBadge } from '@/components/marketplace/status-badge';
import { Card } from '@/components/ui/card';
import { mockPayments } from '@/data/mock';
import { formatMoney } from '@/types/marketplace';

export default function AdminPayments() {
    return (
        <>
            <Head title="Payments & refunds" />
            <div className="flex flex-col gap-6">
                <PageHeader
                    title="Payments & refunds"
                    description="Payment records for eligible services and paid consultations. Gateway and payout rules arrive in Phase 2."
                />

                <p className="light-panel flex items-start gap-2 rounded-xl border bg-[#FBFAF6] px-4 py-3 text-sm text-pretty">
                    <Info
                        aria-hidden="true"
                        className="mt-0.5 size-4 shrink-0"
                    />
                    Prototype view only: no gateway is connected, no money
                    moves, and no payouts are shown — the commission and payout
                    model is still an open decision. Card details are never
                    stored by Leappoint.
                </p>

                <Card className="overflow-hidden py-0">
                    <div className="overflow-x-auto">
                        <table className="w-full min-w-[720px] text-left text-sm">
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
                                        Status
                                    </th>
                                    <th
                                        scope="col"
                                        className="px-5 py-3 font-semibold"
                                    >
                                        Gateway
                                    </th>
                                </tr>
                            </thead>
                            <tbody>
                                {mockPayments.map((payment) => (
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
                                        <td className="px-5 py-3.5">
                                            <StatusBadge
                                                status={payment.status}
                                            />
                                        </td>
                                        <td className="px-5 py-3.5 whitespace-nowrap text-muted-foreground">
                                            {payment.gatewayLabel}
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                </Card>

                <p className="text-sm text-pretty text-muted-foreground">
                    In the live product, payment success is only ever taken from
                    verified gateway webhooks — never from a browser redirect —
                    and refunds/disputes are reflected on the linked order or
                    appointment.
                </p>
            </div>
        </>
    );
}
