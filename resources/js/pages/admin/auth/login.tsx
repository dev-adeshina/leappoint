import { Head } from '@inertiajs/react';
import { ShieldAlert } from 'lucide-react';
import { RoleLoginForm } from '@/components/marketplace/role-auth-forms';

export default function AdminLogin({ status }: { status?: string }) {
    return (
        <>
            <Head title="Admin log in" />
            <div className="mb-8">
                <h1 className="text-3xl font-semibold tracking-tight">
                    Admin log in
                </h1>
                <p className="mt-2 text-sm text-pretty text-muted-foreground">
                    Restricted to authorised platform administrators and support
                    agents.
                </p>
            </div>

            <p className="mb-6 flex items-start gap-2.5 rounded-xl border border-amber-300 bg-amber-50 px-4 py-3 text-sm text-amber-900 dark:border-amber-800 dark:bg-amber-950 dark:text-amber-100">
                <ShieldAlert
                    aria-hidden="true"
                    className="mt-0.5 size-4.5 shrink-0"
                />
                Sign in with the administrator account provisioned for you by
                the platform owner. Admin access is recorded in the audit log.
            </p>

            <RoleLoginForm
                variant="admin"
                registerHref="/admin/register"
                registerLabel="Need admin access?"
                status={status}
            />
        </>
    );
}
