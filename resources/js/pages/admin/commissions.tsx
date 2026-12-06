import { Head, router } from '@inertiajs/react';
import { PageHeader } from '@/components/marketplace/page-header';
import { StatusBadge } from '@/components/marketplace/status-badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { formatMoney } from '@/types/marketplace';

interface CommissionRow {
    id: string;
    paymentReference: string;
    payerName: string;
    providerName: string;
    orderLabel: string;
    ratePercent: number;
    amount: number;
    currency: string;
    status: string;
    createdAtLabel: string;
}

const statuses = [
    { value: '', label: 'All' },
    { value: 'recorded', label: 'Recorded' },
    { value: 'reversed', label: 'Reversed' },
];

export default function AdminCommissions({
    commissions,
    filters,
    totals,
}: {
    commissions: CommissionRow[];
    filters: { status: string };
    totals: { currency: string; recorded: number; reversed: number }[];
}) {
    const visit = (status: string) => {
        router.get('/admin/commissions', status ? { status } : {}, {
            preserveState: true,
            replace: true,
        });
    };

    return (
        <>
            <Head title="Commissions" />
            <div className="flex flex-col gap-6">
                <PageHeader
                    title="Commissions"
                    description="Platform commission recorded from verified payments. A full refund reverses the associated commission."
                />

                {totals.length > 0 ? (
                    <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
                        {totals.map((total) => (
                            <Card key={total.currency} className="py-0">
                                <CardContent className="flex flex-col gap-1 px-5 py-4">
                                    <p className="text-sm text-muted-foreground">
                                        Recorded commission ({total.currency})
                                    </p>
                                    <p className="text-2xl font-semibold">
                                        {formatMoney(
                                            total.recorded,
                                            total.currency,
                                        )}
                                    </p>
                                    <p className="text-xs text-muted-foreground">
                                        Reversed:{' '}
                                        {formatMoney(
                                            total.reversed,
                                            total.currency,
                                        )}
                                    </p>
                                </CardContent>
                            </Card>
                        ))}
                    </div>
                ) : null}

                <div className="flex flex-wrap gap-2">
                    {statuses.map((status) => (
                        <Button
                            key={status.value || 'all'}
                            type="button"
                            size="sm"
                            variant={
                                filters.status === status.value
                                    ? 'default'
                                    : 'outline'
                            }
                            onClick={() => visit(status.value)}
                        >
                            {status.label}
                        </Button>
                    ))}
                </div>

                <Card className="overflow-hidden py-0">
                    <CardContent className="overflow-x-auto px-0 py-0">
                        <table className="w-full text-sm">
                            <thead className="bg-muted/50 text-left">
                                <tr>
                                    <th className="px-4 py-3 font-medium">
                                        Payment
                                    </th>
                                    <th className="px-4 py-3 font-medium">
                                        Provider
                                    </th>
                                    <th className="px-4 py-3 font-medium">
                                        Order
                                    </th>
                                    <th className="px-4 py-3 font-medium">
                                        Rate
                                    </th>
                                    <th className="px-4 py-3 font-medium">
                                        Amount
                                    </th>
                                    <th className="px-4 py-3 font-medium">
                                        Status
                                    </th>
                                    <th className="px-4 py-3 font-medium">
                                        Date
                                    </th>
                                </tr>
                            </thead>
                            <tbody>
                                {commissions.map((commission) => (
                                    <tr
                                        key={commission.id}
                                        className="border-t"
                                    >
                                        <td className="px-4 py-3">
                                            <p className="font-medium">
                                                {commission.paymentReference}
                                            </p>
                                            <p className="text-xs text-muted-foreground">
                                                {commission.payerName}
                                            </p>
                                        </td>
                                        <td className="px-4 py-3">
                                            {commission.providerName}
                                        </td>
                                        <td className="px-4 py-3 text-muted-foreground">
                                            {commission.orderLabel}
                                        </td>
                                        <td className="px-4 py-3">
                                            {commission.ratePercent}%
                                        </td>
                                        <td className="px-4 py-3">
                                            {formatMoney(
                                                commission.amount,
                                                commission.currency,
                                            )}
                                        </td>
                                        <td className="px-4 py-3">
                                            <StatusBadge
                                                status={commission.status}
                                            />
                                        </td>
                                        <td className="px-4 py-3 text-muted-foreground">
                                            {commission.createdAtLabel}
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>

                        {commissions.length === 0 ? (
                            <p className="px-5 py-8 text-center text-sm text-muted-foreground">
                                No commission records match this filter.
                            </p>
                        ) : null}
                    </CardContent>
                </Card>
            </div>
        </>
    );
}
