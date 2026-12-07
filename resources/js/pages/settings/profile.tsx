import { Head } from '@inertiajs/react';
import ProfileSettings from '@/components/profile-settings';
import type { ProfileSettingsProps } from '@/components/profile-settings';
import { edit } from '@/routes/profile';

type Props = ProfileSettingsProps;

export default function Profile(props: Props) {
    return (
        <>
            <Head title="Profile settings" />

            <h1 className="sr-only">Profile settings</h1>

            <ProfileSettings {...props} />
        </>
    );
}

Profile.layout = {
    breadcrumbs: [
        {
            title: 'Profile settings',
            href: edit(),
        },
    ],
};
