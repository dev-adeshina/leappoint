import { Head } from '@inertiajs/react';
import {
    NotificationsList,
    type NotificationRow,
} from '@/components/marketplace/notifications-list';

export default function ProviderNotifications({
    notifications,
}: {
    notifications: NotificationRow[];
}) {
    return (
        <>
            <Head title="Notifications" />
            <NotificationsList
                notifications={notifications}
                readAllUrl="/provider/notifications/read-all"
            />
        </>
    );
}
