import { Head } from '@inertiajs/react';
import { Bell, CheckCheck } from 'lucide-react';
import { useState } from 'react';
import { PageHeader } from '@/components/marketplace/page-header';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { cn } from '@/lib/utils';
import { mockNotifications } from '@/data/mock';

export default function CustomerNotifications() {
    const [notifications, setNotifications] = useState(mockNotifications);
    const unreadCount = notifications.filter((item) => !item.isRead).length;

    return (
        <>
            <Head title="Notifications" />
            <div className="flex flex-col gap-6">
                <PageHeader
                    title="Notifications"
                    description="In-app updates for inquiries, progress, appointments and messages. Email copies arrive for the same events."
                    actions={
                        unreadCount > 0 ? (
                            <Button
                                variant="outline"
                                onClick={() =>
                                    setNotifications((current) =>
                                        current.map((item) => ({
                                            ...item,
                                            isRead: true,
                                        })),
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
                        {notifications.map((notification) => (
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
                                        {notification.title}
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
                        ))}
                    </CardContent>
                </Card>

                <p className="text-sm text-muted-foreground">
                    {unreadCount > 0
                        ? `${unreadCount} unread ${unreadCount === 1 ? 'notification' : 'notifications'}`
                        : 'You are all caught up.'}{' '}
                    Prototype data — live notifications arrive in Backend Phase
                    1.
                </p>
            </div>
        </>
    );
}
