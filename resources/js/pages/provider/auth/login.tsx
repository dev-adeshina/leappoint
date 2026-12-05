import { Head } from '@inertiajs/react';
import { RoleLoginForm } from '@/components/marketplace/role-auth-forms';

export default function ProviderLogin({ status }: { status?: string }) {
    return (
        <>
            <Head title="Provider log in" />
            <div className="mb-8">
                <h1 className="text-3xl font-semibold tracking-tight">
                    Provider log in
                </h1>
                <p className="mt-2 text-sm text-pretty text-muted-foreground">
                    Log in to manage inquiries, service orders, appointments and
                    client bookings.
                </p>
            </div>
            <RoleLoginForm
                variant="provider"
                registerHref="/provider/register"
                registerLabel="Not yet a provider?"
                status={status}
            />
        </>
    );
}
