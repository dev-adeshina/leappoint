import { Head } from '@inertiajs/react';
import { RoleRegisterForm } from '@/components/marketplace/role-auth-forms';

export default function CustomerRegister({
    passwordRules,
}: {
    passwordRules: string;
}) {
    return (
        <>
            <Head title="Create customer account" />
            <div className="mb-8">
                <h1 className="text-3xl font-semibold tracking-tight">
                    Create your account
                </h1>
                <p className="mt-2 text-sm text-pretty text-muted-foreground">
                    One account for finding providers, booking consultations and
                    tracking your cases.
                </p>
            </div>
            <RoleRegisterForm
                variant="customer"
                loginHref="/customer/login"
                passwordRules={passwordRules}
            />
        </>
    );
}
