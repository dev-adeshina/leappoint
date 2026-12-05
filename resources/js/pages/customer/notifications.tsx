import { Head, Link, router } from '@inertiajs/react';
import { Bell, CheckCheck } from 'lucide-react';
import { PageHeader } from '@/components/marketplace/page-header';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { cn } from '@/lib/utils';

interface CustomerNotification {
    id: string;
    title: string;
    description: string;
    url: string;
    createdAtLabel: string;
    isRead: boolean;
}

export default function CustomerNotifications({
    notifications,
}: {
    notifications: CustomerNotification[];
}) {
    const unreadCount = notifications.filter((item) => !item.isRead).length;

    return (
        <>
            <Head title="Notifications" />
            <div className="flex flex-col gap-6">
                <PageHeader
                    title="Notifications"
                    description="Updates for inquiries, case progress, appointments and messages. Email copies arrive for the same events."
                    actions={
                        unreadCount > 0 ? (
                            <Button
                                variant="outline"
                                onClick={() =>
                                    router.post(
                                        '/customer/notifications/read-all',
                                        {},
                                        { preserveState: true },
                                    )
                                }
                            >
                                <CheckCheck aria-hidden="true" />
                                Mark all as read
                            </Button>
                        ) : null
                    }
                />

                <Card className="py-0">
                    <CardContent className="flex flex-col px-5 py-2">
                        {notifications.length > 0 ? (
                            notifications.map((notification) => (
                                <div
                                    key={notification.id}
                                    className="flex items-start gap-3 border-b py-4 last:border-0"
                                >
                                    <span
                                        className={cn(
                                            'mt-0.5 flex size-9 shrink-0 items-center justify-center rounded-lg text-white',
                                            notification.isRead
                                                ? 'bg-[#1C1B17]'
                                                : 'bg-bauhaus-blue',
                                        )}
                                    >
                                        <Bell
                                            aria-hidden="true"
                                            className="size-4.5"
                                        />
                                    </span>
                                    <div className="min-w-0 flex-1">
                                        <p className="flex flex-wrap items-center gap-2 font-medium text-pretty">
                                            <Link
                                                href={notification.url}
                                                className="hover:text-primary hover:underline"
                                            >
                                                {notification.title}
                                            </Link>
                                            {!notification.isRead ? (
                                                <span className="rounded-full bg-primary px-2 py-0.5 text-[11px] font-semibold text-primary-foreground">
                                                    Unread
                                                </span>
                                            ) : null}
                                        </p>
                                        <p className="mt-0.5 text-sm text-pretty text-muted-foreground">
                                            {notification.description}
                                        </p>
                                        <p className="mt-1 text-xs text-muted-foreground">
                                            {notification.createdAtLabel}
                                        </p>
                                    </div>
                                </div>
                            ))
                        ) : (
                            <p className="py-8 text-center text-sm text-muted-foreground">
                                No notifications yet. Updates about your
                                inquiries, cases and appointments will appear
                                here.
                            </p>
                        )}
                    </CardContent>
                </Card>

                <p className="text-sm text-muted-foreground">
                    {unreadCount > 0
                        ? `${unreadCount} unread ${unreadCount === 1 ? 'notification' : 'notifications'}`
                        : 'You are all caught up.'}
                </p>
            </div>
        </>
    );
}
