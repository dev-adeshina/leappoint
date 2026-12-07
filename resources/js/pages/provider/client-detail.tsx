import { Form, Head, Link } from '@inertiajs/react';
import { ArrowLeft, ArrowRight } from 'lucide-react';
import { PageHeader } from '@/components/marketplace/page-header';
import { StatusBadge } from '@/components/marketplace/status-badge';
import { Avatar, AvatarFallback } from '@/components/ui/avatar';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Label } from '@/components/ui/label';
import { Spinner } from '@/components/ui/spinner';
import type { ProviderClient, ServiceOrder } from '@/types/marketplace';

function initials(name: string): string {
    return name
        .split(' ')
        .map((part) => part[0])
        .slice(0, 2)
        .join('')
        .toUpperCase();
}

export default function ProviderClientDetail({
    client,
    orders,
}: {
    client: ProviderClient;
    orders: ServiceOrder[];
}) {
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
                        <AvatarFallback className="bg-[#111317] text-base font-bold text-white">
                            {initials(client.name)}
                        </AvatarFallback>
                    </Avatar>
                    <PageHeader
                        title={client.name}
                        description={`${client.email}${client.phone ? ` · ${client.phone}` : ''}${client.location ? ` · ${client.location}` : ''}`}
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
                                <Form
                                    action={`/provider/clients/${client.id}`}
                                    method="patch"
                                    disableWhileProcessing
                                    className="flex flex-col gap-3"
                                >
                                    {({ processing, errors }) => (
                                        <>
                                            <div className="grid gap-2">
                                                <Label htmlFor="client-notes-edit">
                                                    Notes
                                                </Label>
                                                <textarea
                                                    id="client-notes-edit"
                                                    name="notes"
                                                    rows={4}
                                                    defaultValue={client.notes}
                                                    className="w-full rounded-lg border border-input bg-white px-3 py-2 text-sm shadow-sm outline-none placeholder:text-muted-foreground focus-visible:ring-[3px] focus-visible:ring-ring"
                                                    aria-invalid={Boolean(
                                                        errors.notes,
                                                    )}
                                                />
                                                {errors.notes ? (
                                                    <p
                                                        role="alert"
                                                        className="text-sm text-red-600 dark:text-red-400"
                                                    >
                                                        {errors.notes}
                                                    </p>
                                                ) : null}
                                            </div>
                                            <input
                                                type="hidden"
                                                name="name"
                                                value={client.name}
                                            />
                                            <input
                                                type="hidden"
                                                name="email"
                                                value={client.email}
                                            />
                                            <input
                                                type="hidden"
                                                name="phone"
                                                value={client.phone}
                                            />
                                            <input
                                                type="hidden"
                                                name="location"
                                                value={client.location}
                                            />
                                            <Button
                                                type="submit"
                                                disabled={processing}
                                                variant="outline"
                                                size="sm"
                                                className="w-fit"
                                            >
                                                {processing && <Spinner />}
                                                Save notes
                                            </Button>
                                            <p className="text-xs text-muted-foreground">
                                                Only your organisation can see
                                                this record.
                                            </p>
                                        </>
                                    )}
                                </Form>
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
