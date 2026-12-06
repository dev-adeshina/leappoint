import { Head } from '@inertiajs/react';
import {
    NotificationsList,
    type NotificationRow,
} from '@/components/marketplace/notifications-list';

export default function CustomerNotifications({
    notifications,
}: {
    notifications: NotificationRow[];
}) {
    return (
        <>
            <Head title="Notifications" />
            <NotificationsList
                notifications={notifications}
                readAllUrl="/customer/notifications/read-all"
            />
        </>
    );
}
