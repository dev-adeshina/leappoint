import { Head } from '@inertiajs/react';
import { RoleRegisterForm } from '@/components/marketplace/role-auth-forms';

export default function ProviderRegister({
    passwordRules,
}: {
    passwordRules: string;
}) {
    return (
        <>
            <Head title="Create provider account" />
            <div className="mb-8">
                <h1 className="text-3xl font-semibold tracking-tight">
                    Start offering services
                </h1>
                <p className="mt-2 text-sm text-pretty text-muted-foreground">
                    Create your account, then complete your provider
                    application. Your profile is only published once it has been
                    reviewed and approved.
                </p>
            </div>
            <RoleRegisterForm
                variant="provider"
                loginHref="/provider/login"
                passwordRules={passwordRules}
                showBusinessName
            />
        </>
    );
}
