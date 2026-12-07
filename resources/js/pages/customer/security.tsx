import { Head } from '@inertiajs/react';
import SecuritySettings from '@/components/security-settings';
import type { SecuritySettingsProps } from '@/components/security-settings';
import { PageHeader } from '@/components/marketplace/page-header';

type Props = SecuritySettingsProps;

export default function CustomerSecurity(props: Props) {
    return (
        <>
            <Head title="Security settings" />

            <PageHeader
                title="Security"
                description="Manage your password and optional two-factor authentication. Two-factor is opt-in: enable it to require a verification code at sign-in, or leave it off and turn it off any time from here."
            />

            <div className="mt-6 max-w-2xl">
                <SecuritySettings {...props} />
            </div>
        </>
    );
}
