import {
    Building2,
    CalendarDays,
    FolderOpen,
    Inbox,
    LayoutGrid,
    Mail,
    Plane,
    Settings2,
    Users,
} from 'lucide-react';
import { usePage } from '@inertiajs/react';
import type { ReactNode } from 'react';
import { mockConversations, mockCurrentUser, mockOrders } from '@/data/mock';
import { WorkspaceLayout } from '@/layouts/workspace-layout';

const unreadMessages = mockConversations.reduce(
    (total, conversation) => total + conversation.unreadCount,
    0,
);
const newInquiries = mockOrders.filter(
    (order) =>
        order.status === 'new_inquiry' || order.status === 'awaiting_provider',
).length;

export default function ProviderLayout({ children }: { children: ReactNode }) {
    const { auth } = usePage().props;
    const authUser = auth?.user;
    const user = authUser
        ? {
              name: authUser.name,
              roleLabel:
                  authUser.role === 'admin'
                      ? 'Platform admin'
                      : 'Provider owner · Meridian',
          }
        : mockCurrentUser.provider;

    return (
        <WorkspaceLayout
            areaLabel="Provider workspace"
            user={user}
            utilityHref="/provider/messages"
            navItems={[
                {
                    title: 'Overview',
                    href: '/provider',
                    icon: LayoutGrid,
                    group: 'Workspace',
                },
                {
                    title: 'Inquiries',
                    href: '/provider/inquiries',
                    icon: Inbox,
                    group: 'Workspace',
                    badge: newInquiries || undefined,
                },
                {
                    title: 'Service orders',
                    href: '/provider/orders',
                    icon: FolderOpen,
                    group: 'Workspace',
                },
                {
                    title: 'Appointments',
                    href: '/provider/appointments',
                    icon: CalendarDays,
                    group: 'Workspace',
                },
                {
                    title: 'Messages',
                    href: '/provider/messages',
                    icon: Mail,
                    group: 'Workspace',
                    badge: unreadMessages || undefined,
                },
                {
                    title: 'Clients',
                    href: '/provider/clients',
                    icon: Users,
                    group: 'Manage',
                },
                {
                    title: 'Travel bookings',
                    href: '/provider/bookings',
                    icon: Plane,
                    group: 'Manage',
                },
                {
                    title: 'Services & profile',
                    href: '/provider/services',
                    icon: Settings2,
                    group: 'Manage',
                },
                {
                    title: 'Team & access',
                    href: '/provider/team',
                    icon: Building2,
                    group: 'Manage',
                },
            ]}
        >
            {children}
        </WorkspaceLayout>
    );
}
