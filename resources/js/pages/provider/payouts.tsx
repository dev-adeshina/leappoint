import { Head } from '@inertiajs/react';
import { Wallet } from 'lucide-react';
import { EmptyState } from '@/components/marketplace/empty-state';
import { PageHeader } from '@/components/marketplace/page-header';
import { Pagination } from '@/components/marketplace/pagination';
import type { PaginationMeta } from '@/components/marketplace/pagination';
import { StatusBadge } from '@/components/marketplace/status-badge';
import {
    Card,
    CardContent,
    CardDescription,
    CardHeader,
    CardTitle,
} from '@/components/ui/card';
import { formatMoney } from '@/types/marketplace';

interface BalanceRow {
    providerAccountId: string;
    currency: string;
    gross: number;
    commission: number;
    paidOut: number;
    pending: number;
    available: number;
}

interface PayoutRow {
    id: string;
    providerName: string;
    amount: number;
    currency: string;
    status: string;
    gateway: string | null;
    gatewayReference: string | null;
    paidAtLabel: string | null;
    createdAtLabel: string;
}

export default function ProviderPayouts({
    balances,
    payouts,
    pagination,
    providerAccounts,
}: {
    balances: BalanceRow[];
    payouts: PayoutRow[];
    pagination: PaginationMeta;
    providerAccounts: { id: string; name: string }[];
}) {
    const accountName = (id: string) =>
        providerAccounts.find((account) => account.id === id)?.name ??
        'Provider account';

    return (
        <>
            <Head title="Payouts" />
            <div className="flex flex-col gap-6">
                <PageHeader
                    title="Payouts"
                    description="Your available balance is succeeded payments minus platform commission, tracked per currency. Payouts are arranged by the platform admin."
                />

                <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                    {balances.map((balance) => (
                        <Card
                            key={`${balance.providerAccountId}-${balance.currency}`}
                            className="py-0"
                        >
                            <CardContent className="flex flex-col gap-1 px-5 py-4">
                                <p className="flex items-center gap-2 text-sm text-muted-foreground">
                                    <Wallet
                                        aria-hidden="true"
                                        className="size-4"
                                    />
                                    {accountName(balance.providerAccountId)} ·{' '}
                                    {balance.currency}
                                </p>
                                <p className="text-2xl font-semibold">
                                    {formatMoney(
                                        balance.available,
                                        balance.currency,
                                    )}
                                </p>
                                <p className="text-xs text-muted-foreground">
                                    Earned{' '}
                                    {formatMoney(
                                        balance.gross,
                                        balance.currency,
                                    )}{' '}
                                    − commission{' '}
                                    {formatMoney(
                                        balance.commission,
                                        balance.currency,
                                    )}{' '}
                                    − paid out{' '}
                                    {formatMoney(
                                        balance.paidOut,
                                        balance.currency,
                                    )}
                                    {balance.pending > 0
                                        ? ` − pending ${formatMoney(balance.pending, balance.currency)}`
                                        : ''}
                                </p>
                            </CardContent>
                        </Card>
                    ))}
                </div>

                {balances.length === 0 ? (
                    <EmptyState
                        icon={Wallet}
                        title="No payout balance yet"
                        description="Once payments for your orders or consultations succeed, your available balance (per currency) will appear here."
                    />
                ) : null}

                <Card className="overflow-hidden py-0">
                    <CardHeader className="px-5 pt-5 pb-2">
                        <CardTitle className="text-base">
                            Payout history
                        </CardTitle>
                        <CardDescription>
                            Pending payouts are reserved from your available
                            balance until the transfer completes.
                        </CardDescription>
                    </CardHeader>
                    <CardContent className="overflow-x-auto px-0 py-0">
                        <table className="w-full text-sm">
                            <thead className="bg-muted/50 text-left">
                                <tr>
                                    <th className="px-4 py-3 font-medium">
                                        Amount
                                    </th>
                                    <th className="px-4 py-3 font-medium">
                                        Status
                                    </th>
                                    <th className="px-4 py-3 font-medium">
                                        Reference
                                    </th>
                                    <th className="px-4 py-3 font-medium">
                                        Created
                                    </th>
                                </tr>
                            </thead>
                            <tbody>
                                {payouts.map((payout) => (
                                    <tr key={payout.id} className="border-t">
                                        <td className="px-4 py-3 font-medium">
                                            {formatMoney(
                                                payout.amount,
                                                payout.currency,
                                            )}
                                        </td>
                                        <td className="px-4 py-3">
                                            <StatusBadge
                                                status={payout.status}
                                                label={
                                                    payout.status === 'pending'
                                                        ? 'Pending'
                                                        : undefined
                                                }
                                            />
                                        </td>
                                        <td className="px-4 py-3 text-muted-foreground">
                                            {payout.gatewayReference ??
                                                payout.gateway ??
                                                '—'}
                                            {payout.paidAtLabel
                                                ? ` · paid ${payout.paidAtLabel}`
                                                : ''}
                                        </td>
                                        <td className="px-4 py-3 text-muted-foreground">
                                            {payout.createdAtLabel}
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                        {payouts.length === 0 ? (
                            <p className="px-5 py-8 text-center text-sm text-muted-foreground">
                                No payouts yet.
                            </p>
                        ) : null}
                    </CardContent>
                    <div className="px-5 pb-5">
                        <Pagination meta={pagination} label="payouts" />
                    </div>
                </Card>
            </div>
        </>
    );
}
