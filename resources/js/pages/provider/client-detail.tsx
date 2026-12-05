import { Head, Link } from '@inertiajs/react';
import { ArrowLeft, ArrowRight } from 'lucide-react';
import { EmptyState } from '@/components/marketplace/empty-state';
import { PageHeader } from '@/components/marketplace/page-header';
import { StatusBadge } from '@/components/marketplace/status-badge';
import { Avatar, AvatarFallback } from '@/components/ui/avatar';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { mockClients, mockOrders } from '@/data/mock';

function initials(name: string): string {
    return name
        .split(' ')
        .map((part) => part[0])
        .slice(0, 2)
        .join('')
        .toUpperCase();
}

export default function ProviderClientDetail({
    clientId,
}: {
    clientId: string;
}) {
    const client = mockClients.find((item) => item.id === clientId);

    if (!client) {
        return (
            <>
                <Head title="Client not found" />
                <EmptyState
                    title="Client not found"
                    description="This client record is not available in the prototype data."
                    action={
                        <Button variant="outline" asChild>
                            <Link href="/provider/clients">
                                Back to clients
                            </Link>
                        </Button>
                    }
                />
            </>
        );
    }

    const orders = mockOrders.filter(
        (order) => order.customerName === client.name,
    );

    return (
        <>
            <Head title={client.name} />
            <div className="flex flex-col gap-6">
                <Link
                    href="/provider/clients"
                    className="inline-flex w-fit items-center gap-1.5 text-sm font-medium text-muted-foreground hover:text-foreground"
                >
                    <ArrowLeft aria-hidden="true" className="size-4" />
                    Back to clients
                </Link>

                <div className="flex flex-wrap items-center gap-4">
                    <Avatar className="size-14 shrink-0">
                        <AvatarFallback className="bg-[#1C1B17] text-base font-bold text-white">
                            {initials(client.name)}
                        </AvatarFallback>
                    </Avatar>
                    <PageHeader
                        title={client.name}
                        description={`${client.email} · ${client.phone} · ${client.location}`}
                    />
                </div>

                <div className="grid items-start gap-6 lg:grid-cols-[1.618fr_1fr]">
                    <Card className="py-0">
                        <CardHeader className="px-5 pt-5 pb-2">
                            <CardTitle className="text-base">
                                Service orders
                            </CardTitle>
                        </CardHeader>
                        <CardContent className="flex flex-col gap-3 px-5 pb-5">
                            {orders.length > 0 ? (
                                orders.map((order) => (
                                    <div
                                        key={order.id}
                                        className="flex flex-wrap items-center justify-between gap-2 border-b pb-3 last:border-0 last:pb-0"
                                    >
                                        <div className="min-w-0">
                                            <p className="text-sm font-medium text-pretty">
                                                {order.serviceName}
                                            </p>
                                            <p className="text-xs text-muted-foreground">
                                                {order.orderNumber} · Started{' '}
                                                {order.createdAt} ·{' '}
                                                {order.providerName}
                                            </p>
                                        </div>
                                        <div className="flex items-center gap-2">
                                            <StatusBadge
                                                status={order.status}
                                            />
                                            <Button
                                                size="sm"
                                                variant="outline"
                                                asChild
                                            >
                                                <Link
                                                    href={`/provider/orders/${order.id}`}
                                                >
                                                    Open case
                                                    <ArrowRight aria-hidden="true" />
                                                </Link>
                                            </Button>
                                        </div>
                                    </div>
                                ))
                            ) : (
                                <p className="text-sm text-muted-foreground">
                                    No orders for this client yet.
                                </p>
                            )}
                        </CardContent>
                    </Card>

                    <aside className="flex flex-col gap-4">
                        <Card className="py-0">
                            <CardHeader className="px-5 pt-5 pb-2">
                                <CardTitle className="text-base">
                                    Client notes
                                </CardTitle>
                            </CardHeader>
                            <CardContent className="px-5 pb-5">
                                <p className="text-sm text-pretty text-muted-foreground">
                                    {client.notes}
                                </p>
                                <p className="mt-2 text-xs text-muted-foreground">
                                    Only your organisation can see this record.
                                </p>
                            </CardContent>
                        </Card>

                        <Card className="py-0">
                            <CardContent className="flex flex-col gap-2 px-5 py-5">
                                <Button asChild>
                                    <Link href="/provider/bookings">
                                        Book travel for this client
                                    </Link>
                                </Button>
                                <Button variant="outline" asChild>
                                    <Link href="/provider/messages">
                                        Message client
                                    </Link>
                                </Button>
                            </CardContent>
                        </Card>
                    </aside>
                </div>
            </div>
        </>
    );
}
