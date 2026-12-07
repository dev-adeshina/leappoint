import { Head } from '@inertiajs/react';
import SecuritySettings from '@/components/security-settings';
import type { SecuritySettingsProps } from '@/components/security-settings';
import { edit } from '@/routes/security';

type Props = SecuritySettingsProps;

export default function Security(props: Props) {
    return (
        <>
            <Head title="Security settings" />

            <h1 className="sr-only">Security settings</h1>

            <SecuritySettings {...props} />
        </>
    );
}

Security.layout = {
    breadcrumbs: [
        {
            title: 'Security settings',
            href: edit(),
        },
    ],
};
