import { Head } from '@inertiajs/react';
import { RoleLoginForm } from '@/components/marketplace/role-auth-forms';

export default function CustomerLogin({ status }: { status?: string }) {
    return (
        <>
            <Head title="Customer log in" />
            <div className="mb-8">
                <h1 className="text-3xl font-semibold tracking-tight">
                    Welcome back
                </h1>
                <p className="mt-2 text-sm text-pretty text-muted-foreground">
                    Log in to track your services, appointments, messages and
                    travel bookings.
                </p>
            </div>
            <RoleLoginForm
                variant="customer"
                registerHref="/customer/register"
                registerLabel="New to Leappoint?"
                status={status}
            />
        </>
    );
}
