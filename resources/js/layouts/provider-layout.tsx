import {
    Bell,
    Building2,
    CalendarDays,
    FolderOpen,
    Inbox,
    LayoutGrid,
    LifeBuoy,
    ListChecks,
    Mail,
    Plane,
    Settings,
    Settings2,
    ShieldCheck,
    Star,
    Users,
    Wallet,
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
                    title: 'Notifications',
                    href: '/provider/notifications',
                    icon: Bell,
                    group: 'Workspace',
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
                    title: 'Workflow templates',
                    href: '/provider/workflow-templates',
                    icon: ListChecks,
                    group: 'Manage',
                },
                {
                    title: 'Reviews',
                    href: '/provider/reviews',
                    icon: Star,
                    group: 'Manage',
                },
                {
                    title: 'Payouts',
                    href: '/provider/payouts',
                    icon: Wallet,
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
                {
                    title: 'Support',
                    href: '/provider/support',
                    icon: LifeBuoy,
                    group: 'Manage',
                },
                {
                    title: 'Security',
                    href: '/provider/security',
                    icon: ShieldCheck,
                    group: 'Manage',
                },
                {
                    title: 'Profile',
                    href: '/provider/profile',
                    icon: Settings,
                    group: 'Manage',
                },
            ]}
        >
            {children}
        </WorkspaceLayout>
    );
}
