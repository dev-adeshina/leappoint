import {
    Bell,
    CalendarDays,
    FolderOpen,
    LayoutGrid,
    LifeBuoy,
    Mail,
    Plane,
    Settings,
    ShieldCheck,
} from 'lucide-react';
import { usePage } from '@inertiajs/react';
import type { ReactNode } from 'react';
import {
    mockConversations,
    mockCurrentUser,
    mockNotifications,
} from '@/data/mock';
import { WorkspaceLayout } from '@/layouts/workspace-layout';

const unreadMessages = mockConversations.reduce(
    (total, conversation) => total + conversation.unreadCount,
    0,
);
const mockUnreadNotifications = mockNotifications.filter(
    (item) => !item.isRead,
).length;

export default function CustomerLayout({ children }: { children: ReactNode }) {
    const { auth, unreadNotifications } = usePage().props;
    const serverUnreadNotifications =
        typeof unreadNotifications === 'number'
            ? unreadNotifications
            : mockUnreadNotifications;
    const authUser = auth?.user;
    const user = authUser
        ? {
              name: authUser.name,
              roleLabel:
                  authUser.role === 'admin' ? 'Platform admin' : 'Customer',
          }
        : mockCurrentUser.customer;

    return (
        <WorkspaceLayout
            areaLabel="Customer account"
            user={user}
            utilityHref="/customer/notifications"
            navItems={[
                {
                    title: 'Overview',
                    href: '/customer',
                    icon: LayoutGrid,
                    group: 'My workspace',
                },
                {
                    title: 'My services',
                    href: '/customer/orders',
                    icon: FolderOpen,
                    group: 'My workspace',
                },
                {
                    title: 'Appointments',
                    href: '/customer/appointments',
                    icon: CalendarDays,
                    group: 'My workspace',
                },
                {
                    title: 'Messages',
                    href: '/customer/messages',
                    icon: Mail,
                    group: 'My workspace',
                    badge: unreadMessages || undefined,
                },
                {
                    title: 'Travel bookings',
                    href: '/customer/bookings',
                    icon: Plane,
                    group: 'Account',
                },
                {
                    title: 'Notifications',
                    href: '/customer/notifications',
                    icon: Bell,
                    group: 'Account',
                    badge: serverUnreadNotifications || undefined,
                },
                {
                    title: 'Support',
                    href: '/customer/support',
                    icon: LifeBuoy,
                    group: 'Account',
                },
                {
                    title: 'Security',
                    href: '/customer/security',
                    icon: ShieldCheck,
                    group: 'Account',
                },
                {
                    title: 'Profile',
                    href: '/customer/profile',
                    icon: Settings,
                    group: 'Account',
                },
            ]}
        >
            {children}
        </WorkspaceLayout>
    );
}
