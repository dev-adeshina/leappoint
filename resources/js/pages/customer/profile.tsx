import { Head } from '@inertiajs/react';
import ProfileSettings from '@/components/profile-settings';
import type { ProfileSettingsProps } from '@/components/profile-settings';
import { PageHeader } from '@/components/marketplace/page-header';

type Props = ProfileSettingsProps;

export default function CustomerProfile(props: Props) {
    return (
        <>
            <Head title="Profile settings" />

            <PageHeader
                title="Profile"
                description="Your Leappoint account details. Keep your name and email up to date — verification and password-reset emails are sent to this address."
            />

            <div className="mt-6 max-w-2xl">
                <ProfileSettings {...props} />
            </div>
        </>
    );
}
