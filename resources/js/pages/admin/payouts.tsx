import { Form, Head } from '@inertiajs/react';
import { Banknote } from 'lucide-react';
import { PageHeader } from '@/components/marketplace/page-header';
import { Pagination } from '@/components/marketplace/pagination';
import type { PaginationMeta } from '@/components/marketplace/pagination';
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
import { formatMoney } from '@/types/marketplace';

interface BalanceRow {
    providerAccountId: string;
    providerName: string;
    currency: string;
    gross: number;
    commission: number;
    paidOut: number;
    pending: number;
    available: number;
}

interface PayoutRow {
    id: string;
    providerAccountId: string;
    providerName: string;
    amount: number;
    currency: string;
    status: string;
    gateway: string | null;
    gatewayReference: string | null;
    paidAtLabel: string | null;
    createdAtLabel: string;
}

const inputClasses =
    'h-11 rounded-lg border-input bg-white px-3 text-sm shadow-sm outline-none placeholder:text-muted-foreground focus-visible:ring-[3px] focus-visible:ring-ring';
const selectClasses =
    'h-11 w-full rounded-lg border border-input bg-white px-3 text-sm shadow-sm outline-none focus-visible:ring-[3px] focus-visible:ring-ring';

export default function AdminPayouts({
    balances,
    payouts,
    pagination,
    providerAccounts,
    currencies,
    defaultCurrency,
}: {
    balances: BalanceRow[];
    payouts: PayoutRow[];
    pagination: PaginationMeta;
    providerAccounts: { id: string; name: string }[];
    currencies: string[];
    defaultCurrency: string;
}) {
    return (
        <>
            <Head title="Provider payouts" />
            <div className="flex flex-col gap-6">
                <PageHeader
                    title="Provider payouts"
                    description="Available balances are succeeded payments minus recorded commission, tracked per currency. Creating a payout reserves the amount until it is marked paid or failed."
                />

                <Card className="py-0">
                    <CardHeader className="px-5 pt-5 pb-2">
                        <CardTitle className="flex items-center gap-2 text-base">
                            <Banknote
                                aria-hidden="true"
                                className="size-4.5 text-primary"
                            />
                            Available balances
                        </CardTitle>
                        <CardDescription>
                            Per provider account and currency. Pending payouts
                            are already deducted from the available amount.
                        </CardDescription>
                    </CardHeader>
                    <CardContent className="overflow-x-auto px-0 py-0">
                        <table className="w-full text-sm">
                            <thead className="bg-muted/50 text-left">
                                <tr>
                                    <th className="px-4 py-3 font-medium">
                                        Provider
                                    </th>
                                    <th className="px-4 py-3 font-medium">
                                        Currency
                                    </th>
                                    <th className="px-4 py-3 font-medium">
                                        Earned
                                    </th>
                                    <th className="px-4 py-3 font-medium">
                                        Commission
                                    </th>
                                    <th className="px-4 py-3 font-medium">
                                        Paid out
                                    </th>
                                    <th className="px-4 py-3 font-medium">
                                        Pending
                                    </th>
                                    <th className="px-4 py-3 font-medium">
                                        Available
                                    </th>
                                </tr>
                            </thead>
                            <tbody>
                                {balances.map((balance) => (
                                    <tr
                                        key={`${balance.providerAccountId}-${balance.currency}`}
                                        className="border-t"
                                    >
                                        <td className="px-4 py-3 font-medium">
                                            {balance.providerName}
                                        </td>
                                        <td className="px-4 py-3">
                                            {balance.currency}
                                        </td>
                                        <td className="px-4 py-3">
                                            {formatMoney(
                                                balance.gross,
                                                balance.currency,
                                            )}
                                        </td>
                                        <td className="px-4 py-3 text-muted-foreground">
                                            {formatMoney(
                                                balance.commission,
                                                balance.currency,
                                            )}
                                        </td>
                                        <td className="px-4 py-3 text-muted-foreground">
                                            {formatMoney(
                                                balance.paidOut,
                                                balance.currency,
                                            )}
                                        </td>
                                        <td className="px-4 py-3 text-muted-foreground">
                                            {formatMoney(
                                                balance.pending,
                                                balance.currency,
                                            )}
                                        </td>
                                        <td className="px-4 py-3 font-semibold">
                                            {formatMoney(
                                                balance.available,
                                                balance.currency,
                                            )}
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                        {balances.length === 0 ? (
                            <p className="px-5 py-8 text-center text-sm text-muted-foreground">
                                No provider earnings yet.
                            </p>
                        ) : null}
                    </CardContent>
                </Card>

                <Card className="py-0">
                    <CardHeader className="px-5 pt-5 pb-2">
                        <CardTitle className="text-base">
                            Create payout
                        </CardTitle>
                        <CardDescription>
                            Creates a pending payout against the available
                            balance. Mark it paid once the bank transfer is
                            done.
                        </CardDescription>
                    </CardHeader>
                    <CardContent className="px-5 pb-5">
                        <Form
                            method="post"
                            action="/admin/payouts"
                            disableWhileProcessing
                            className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4"
                        >
                            {({ processing, errors }) => (
                                <>
                                    <div className="grid gap-1">
                                        <Label htmlFor="payout-provider">
                                            Provider account
                                        </Label>
                                        <select
                                            id="payout-provider"
                                            name="providerAccountId"
                                            required
                                            className={selectClasses}
                                        >
                                            {providerAccounts.map((account) => (
                                                <option
                                                    key={account.id}
                                                    value={account.id}
                                                >
                                                    {account.name}
                                                </option>
                                            ))}
                                        </select>
                                        {errors.providerAccountId ? (
                                            <p
                                                role="alert"
                                                className="text-sm font-medium text-red-600"
                                            >
                                                {errors.providerAccountId}
                                            </p>
                                        ) : null}
                                    </div>
                                    <div className="grid gap-1">
                                        <Label htmlFor="payout-currency">
                                            Currency
                                        </Label>
                                        <select
                                            id="payout-currency"
                                            name="currency"
                                            defaultValue={defaultCurrency}
                                            className={selectClasses}
                                        >
                                            {currencies.map((currency) => (
                                                <option
                                                    key={currency}
                                                    value={currency}
                                                >
                                                    {currency}
                                                </option>
                                            ))}
                                        </select>
                                        {errors.currency ? (
                                            <p
                                                role="alert"
                                                className="text-sm font-medium text-red-600"
                                            >
                                                {errors.currency}
                                            </p>
                                        ) : null}
                                    </div>
                                    <div className="grid gap-1">
                                        <Label htmlFor="payout-amount">
                                            Amount
                                        </Label>
                                        <Input
                                            id="payout-amount"
                                            name="amount"
                                            type="number"
                                            min="0.01"
                                            step="0.01"
                                            required
                                            placeholder="0.00"
                                            className={inputClasses}
                                            aria-invalid={Boolean(
                                                errors.amount,
                                            )}
                                        />
                                        {errors.amount ? (
                                            <p
                                                role="alert"
                                                className="text-sm font-medium text-red-600"
                                            >
                                                {errors.amount}
                                            </p>
                                        ) : null}
                                    </div>
                                    <div className="flex items-end">
                                        <Button
                                            type="submit"
                                            disabled={processing}
                                            className="w-full"
                                        >
                                            Create pending payout
                                        </Button>
                                    </div>
                                </>
                            )}
                        </Form>
                    </CardContent>
                </Card>

                <Card className="overflow-hidden py-0">
                    <CardHeader className="px-5 pt-5 pb-2">
                        <CardTitle className="text-base">
                            Payout history
                        </CardTitle>
                    </CardHeader>
                    <CardContent className="overflow-x-auto px-0 py-0">
                        <table className="w-full text-sm">
                            <thead className="bg-muted/50 text-left">
                                <tr>
                                    <th className="px-4 py-3 font-medium">
                                        Provider
                                    </th>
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
                                    <th className="px-4 py-3 font-medium">
                                        Actions
                                    </th>
                                </tr>
                            </thead>
                            <tbody>
                                {payouts.map((payout) => (
                                    <tr key={payout.id} className="border-t">
                                        <td className="px-4 py-3 font-medium">
                                            {payout.providerName}
                                        </td>
                                        <td className="px-4 py-3">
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
                                        <td className="px-4 py-3">
                                            {payout.status === 'pending' ? (
                                                <div className="flex flex-wrap items-center gap-2">
                                                    <Form
                                                        method="patch"
                                                        action={`/admin/payouts/${payout.id}/status`}
                                                        disableWhileProcessing
                                                        className="flex items-center gap-2"
                                                    >
                                                        {({ processing }) => (
                                                            <>
                                                                <input
                                                                    type="hidden"
                                                                    name="status"
                                                                    value="paid"
                                                                />
                                                                <Input
                                                                    name="gatewayReference"
                                                                    placeholder="Bank reference (optional)"
                                                                    className="h-9 w-44"
                                                                    aria-label={`Bank reference for payout ${payout.id}`}
                                                                />
                                                                <Button
                                                                    type="submit"
                                                                    size="sm"
                                                                    disabled={
                                                                        processing
                                                                    }
                                                                >
                                                                    Mark paid
                                                                </Button>
                                                            </>
                                                        )}
                                                    </Form>
                                                    <Form
                                                        method="patch"
                                                        action={`/admin/payouts/${payout.id}/status`}
                                                        disableWhileProcessing
                                                    >
                                                        {({ processing }) => (
                                                            <>
                                                                <input
                                                                    type="hidden"
                                                                    name="status"
                                                                    value="failed"
                                                                />
                                                                <Button
                                                                    type="submit"
                                                                    size="sm"
                                                                    variant="outline"
                                                                    disabled={
                                                                        processing
                                                                    }
                                                                >
                                                                    Mark failed
                                                                </Button>
                                                            </>
                                                        )}
                                                    </Form>
                                                </div>
                                            ) : (
                                                <span className="text-muted-foreground">
                                                    —
                                                </span>
                                            )}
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
