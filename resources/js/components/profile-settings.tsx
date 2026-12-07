import { Form, Link, usePage } from '@inertiajs/react';
import { Check, Info } from 'lucide-react';
import ProfileController from '@/actions/App/Http/Controllers/Settings/ProfileController';
import DeleteUser from '@/components/delete-user';
import Heading from '@/components/heading';
import InputError from '@/components/input-error';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { send } from '@/routes/verification';
import type { Auth } from '@/types';

export type ProfileSettingsProps = {
    mustVerifyEmail: boolean;
    status?: string;
};

type PageProps = {
    auth: Auth;
};

/**
 * Name/email form, verification notice and account deletion, shared by the
 * generic settings page and each workspace profile page
 * (customer/provider/admin).
 */
export default function ProfileSettings({
    mustVerifyEmail,
    status,
}: ProfileSettingsProps) {
    const page = usePage<PageProps>();
    const { auth } = page.props;
    const user = auth.user;

    const initials = user.name
        .split(/\s+/)
        .map((part) => part.charAt(0))
        .slice(0, 2)
        .join('')
        .toUpperCase();

    const workspaceLabel = page.url.startsWith('/provider')
        ? 'Provider account'
        : page.url.startsWith('/admin')
          ? 'Platform admin'
          : 'Customer account';

    const memberSince = new Date(user.created_at).getFullYear();

    return (
        <div className="flex flex-col gap-10">
            <section className="rounded-xl border bg-card p-6 shadow-sm">
                <div className="flex items-center gap-4">
                    <span
                        aria-hidden="true"
                        className="flex h-14 w-14 shrink-0 items-center justify-center rounded-full bg-bauhaus-blue/10 font-headline text-lg font-semibold text-bauhaus-blue dark:bg-bauhaus-blue/20"
                    >
                        {initials}
                    </span>
                    <div className="min-w-0">
                        <p className="truncate font-headline text-lg font-semibold tracking-tight">
                            {user.name}
                        </p>
                        <p className="truncate text-sm text-muted-foreground">
                            {user.email}
                        </p>
                        <p className="mt-0.5 text-xs text-muted-foreground">
                            {workspaceLabel}
                            {!Number.isNaN(memberSince)
                                ? ` · Member since ${memberSince}`
                                : null}
                        </p>
                    </div>
                </div>

                <div className="mt-8">
                    <Heading
                        variant="small"
                        title="Profile information"
                        description="Update your name and email address. If you change your email, you will need to verify it again before signing in with the new address."
                    />
                </div>

                <Form
                    {...ProfileController.update.form()}
                    options={{
                        preserveScroll: true,
                    }}
                    className="mt-6 space-y-6"
                >
                    {({ processing, errors, wasSuccessful }) => (
                        <>
                            <div className="grid gap-2">
                                <Label htmlFor="name">Name</Label>

                                <Input
                                    id="name"
                                    defaultValue={user.name}
                                    name="name"
                                    required
                                    autoComplete="name"
                                    placeholder="Full name"
                                />

                                <InputError message={errors.name} />
                            </div>

                            <div className="grid gap-2">
                                <Label htmlFor="email">Email address</Label>

                                <Input
                                    id="email"
                                    type="email"
                                    defaultValue={user.email}
                                    name="email"
                                    required
                                    autoComplete="username"
                                    placeholder="Email address"
                                />

                                <InputError message={errors.email} />
                            </div>

                            {mustVerifyEmail &&
                                user.email_verified_at === null && (
                                    <div className="flex gap-3 rounded-lg border border-amber-200 bg-amber-50 p-4 dark:border-amber-500/30 dark:bg-amber-500/10">
                                        <Info className="mt-0.5 h-4 w-4 shrink-0 text-amber-600 dark:text-amber-400" />
                                        <div className="text-sm">
                                            <p className="font-medium text-amber-900 dark:text-amber-100">
                                                Email not verified
                                            </p>
                                            <p className="mt-0.5 text-amber-800 dark:text-amber-200/80">
                                                Verify your email address to
                                                secure your account.{' '}
                                                <Link
                                                    href={send()}
                                                    as="button"
                                                    className="font-medium text-amber-900 underline decoration-amber-300 underline-offset-4 transition-colors hover:decoration-current dark:text-amber-100 dark:decoration-amber-500/60"
                                                >
                                                    Re-send the verification
                                                    email
                                                </Link>
                                            </p>

                                            {status ===
                                                'verification-link-sent' && (
                                                <p className="mt-1.5 font-medium text-green-700 dark:text-green-400">
                                                    A new verification link has
                                                    been sent to your email
                                                    address.
                                                </p>
                                            )}
                                        </div>
                                    </div>
                                )}

                            <div className="flex items-center gap-4">
                                <Button
                                    disabled={processing}
                                    data-test="update-profile-button"
                                >
                                    {processing ? 'Saving…' : 'Save changes'}
                                </Button>

                                {wasSuccessful && (
                                    <span className="inline-flex items-center gap-1 text-sm font-medium text-green-600 dark:text-green-400">
                                        <Check className="h-4 w-4" />
                                        Saved
                                    </span>
                                )}
                            </div>
                        </>
                    )}
                </Form>
            </section>

            <DeleteUser />
        </div>
    );
}
