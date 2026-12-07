import {
    Building2,
    ClipboardList,
    FileText,
    FolderOpen,
    LayoutGrid,
    LifeBuoy,
    ListChecks,
    Banknote,
    Percent,
    ScrollText,
    Settings,
    Shapes,
    ShieldCheck,
    Star,
    Users,
    Wallet,
} from 'lucide-react';
import { usePage } from '@inertiajs/react';
import type { ReactNode } from 'react';
import { mockCurrentUser, mockProviderApplications } from '@/data/mock';
import { WorkspaceLayout } from '@/layouts/workspace-layout';

const pendingApplications = mockProviderApplications.filter(
    (application) => application.status === 'pending',
).length;

export default function AdminLayout({ children }: { children: ReactNode }) {
    const { auth } = usePage().props;
    const authUser = auth?.user;
    const user = authUser
        ? {
              name: authUser.name,
              roleLabel:
                  authUser.role === 'admin'
                      ? 'Platform admin'
                      : 'Platform admin (demo)',
          }
        : mockCurrentUser.admin;

    return (
        <WorkspaceLayout
            areaLabel="Admin & support"
            user={user}
            utilityHref="/admin/support"
            navItems={[
                {
                    title: 'Overview',
                    href: '/admin',
                    icon: LayoutGrid,
                    group: 'Platform',
                },
                {
                    title: 'Provider applications',
                    href: '/admin/provider-applications',
                    icon: ClipboardList,
                    group: 'Platform',
                    badge: pendingApplications || undefined,
                },
                {
                    title: 'Providers',
                    href: '/admin/providers',
                    icon: Building2,
                    group: 'Platform',
                },
                {
                    title: 'Users',
                    href: '/admin/users',
                    icon: Users,
                    group: 'Platform',
                },
                {
                    title: 'Service listings',
                    href: '/admin/listings',
                    icon: FileText,
                    group: 'Platform',
                },
                {
                    title: 'Service orders',
                    href: '/admin/orders',
                    icon: FolderOpen,
                    group: 'Platform',
                },
                {
                    title: 'Payments & refunds',
                    href: '/admin/payments',
                    icon: Wallet,
                    group: 'Operations',
                },
                {
                    title: 'Commissions',
                    href: '/admin/commissions',
                    icon: Percent,
                    group: 'Operations',
                },
                {
                    title: 'Payouts',
                    href: '/admin/payouts',
                    icon: Banknote,
                    group: 'Operations',
                },
                {
                    title: 'Support cases',
                    href: '/admin/support',
                    icon: LifeBuoy,
                    group: 'Operations',
                },
                {
                    title: 'Reviews',
                    href: '/admin/reviews',
                    icon: Star,
                    group: 'Operations',
                },
                {
                    title: 'Categories & templates',
                    href: '/admin/categories',
                    icon: Shapes,
                    group: 'Operations',
                },
                {
                    title: 'Workflow templates',
                    href: '/admin/workflow-templates',
                    icon: ListChecks,
                    group: 'Operations',
                },
                {
                    title: 'Audit log',
                    href: '/admin/audit',
                    icon: ScrollText,
                    group: 'Operations',
                },
                {
                    title: 'Security',
                    href: '/admin/security',
                    icon: ShieldCheck,
                    group: 'Operations',
                },
                {
                    title: 'Profile',
                    href: '/admin/profile',
                    icon: Settings,
                    group: 'Operations',
                },
            ]}
        >
            {children}
        </WorkspaceLayout>
    );
}
