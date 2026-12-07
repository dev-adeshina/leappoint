import { Form, Link } from '@inertiajs/react';
import InputError from '@/components/input-error';
import PasswordInput from '@/components/password-input';
import TextLink from '@/components/text-link';
import { Button } from '@/components/ui/button';
import { Checkbox } from '@/components/ui/checkbox';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Spinner } from '@/components/ui/spinner';
import { cn } from '@/lib/utils';
import { store as loginStore } from '@/routes/login';
import { request as passwordRequest } from '@/routes/password';
import { store as registerStore } from '@/routes/register';

type RoleVariant = 'customer' | 'provider' | 'admin';

const buttonClasses: Record<RoleVariant, string> = {
    customer:
        'bg-bauhaus-red text-white shadow-[3px_3px_0_0_var(--ink)] hover:bg-[#B91C1C]',
    provider:
        'bg-bauhaus-blue text-white shadow-[3px_3px_0_0_var(--ink)] hover:bg-[#173FA8]',
    admin: 'bg-[#111317] text-white shadow-[3px_3px_0_0_var(--bauhaus-yellow)] hover:bg-[#33302A]',
};

const fieldInputClasses = 'h-11 rounded-sharp bg-white text-ink';

/**
 * Login form for a specific service entry point. Posts to the shared
 * Fortify login endpoint; role-based post-login routing (customer →
 * /customer, provider → /provider, admin → /admin) is enforced
 * server-side in Backend Phase 1 via a Fortify LoginResponse.
 */
export function RoleLoginForm({
    variant,
    registerHref,
    registerLabel,
    status,
}: {
    variant: RoleVariant;
    registerHref: string;
    registerLabel: string;
    status?: string;
}) {
    return (
        <div className="flex flex-col gap-6">
            <Form
                {...loginStore.form()}
                resetOnSuccess={['password']}
                className="flex flex-col gap-6"
            >
                {({ processing, errors }) => (
                    <>
                        <div className="grid gap-5">
                            <div className="grid gap-2">
                                <Label htmlFor="email">Email address</Label>
                                <Input
                                    id="email"
                                    type="email"
                                    name="email"
                                    required
                                    autoFocus
                                    tabIndex={1}
                                    autoComplete="email"
                                    placeholder="email@example.com"
                                    className={fieldInputClasses}
                                />
                                <InputError message={errors.email} />
                            </div>

                            <div className="grid gap-2">
                                <div className="flex items-center">
                                    <Label htmlFor="password">Password</Label>
                                    <TextLink
                                        href={passwordRequest()}
                                        className="ml-auto text-sm"
                                        tabIndex={5}
                                    >
                                        Forgot your password?
                                    </TextLink>
                                </div>
                                <PasswordInput
                                    id="password"
                                    name="password"
                                    required
                                    tabIndex={2}
                                    autoComplete="current-password"
                                    placeholder="Password"
                                    className={fieldInputClasses}
                                />
                                <InputError message={errors.password} />
                            </div>

                            <div className="flex items-center space-x-3">
                                <Checkbox
                                    id="remember"
                                    name="remember"
                                    tabIndex={3}
                                />
                                <Label htmlFor="remember">Remember me</Label>
                            </div>

                            <Button
                                type="submit"
                                className={cn(
                                    'mt-2 h-11 w-full',
                                    buttonClasses[variant],
                                )}
                                tabIndex={4}
                                disabled={processing}
                                data-test="login-button"
                            >
                                {processing && <Spinner />}
                                Log in
                            </Button>
                        </div>

                        <p className="text-center text-sm text-muted-foreground">
                            {registerLabel}{' '}
                            <TextLink href={registerHref} tabIndex={6}>
                                Sign up
                            </TextLink>
                        </p>
                    </>
                )}
            </Form>

            {status ? (
                <div className="text-center text-sm font-medium text-emerald-700 dark:text-emerald-300">
                    {status}
                </div>
            ) : null}
        </div>
    );
}

/**
 * Sign-up form for customer and provider entry points. Posts to the
 * shared Fortify registration endpoint; provider accounts complete
 * their business application after sign-up (UI Step 2 / Backend Phase 1).
 */
export function RoleRegisterForm({
    variant,
    loginHref,
    passwordRules,
    showBusinessName = false,
}: {
    variant: 'customer' | 'provider';
    loginHref: string;
    passwordRules: string;
    showBusinessName?: boolean;
}) {
    return (
        <Form
            {...registerStore.form()}
            resetOnSuccess={['password', 'password_confirmation']}
            disableWhileProcessing
            className="flex flex-col gap-6"
        >
            {({ processing, errors }) => (
                <>
                    {variant === 'provider' ? (
                        <input
                            type="hidden"
                            name="account_intent"
                            value="provider"
                        />
                    ) : null}
                    <div className="grid gap-5">
                        <div className="grid gap-2">
                            <Label htmlFor="name">Full name</Label>
                            <Input
                                id="name"
                                type="text"
                                required
                                autoFocus
                                tabIndex={1}
                                autoComplete="name"
                                name="name"
                                placeholder="Full name"
                                className={fieldInputClasses}
                            />
                            <InputError
                                message={errors.name}
                                className="mt-2"
                            />
                        </div>

                        {showBusinessName ? (
                            <div className="grid gap-2">
                                <Label htmlFor="business_name">
                                    Business or trading name
                                </Label>
                                <Input
                                    id="business_name"
                                    type="text"
                                    tabIndex={2}
                                    autoComplete="organization"
                                    name="business_name"
                                    placeholder="e.g. Meridian Study Advisors"
                                    className={fieldInputClasses}
                                />
                                <p className="text-xs text-pretty text-muted-foreground">
                                    You will confirm full business details in
                                    your provider application after sign-up.
                                    Your profile only becomes public once
                                    approved.
                                </p>
                            </div>
                        ) : null}

                        <div className="grid gap-2">
                            <Label htmlFor="email">Email address</Label>
                            <Input
                                id="email"
                                type="email"
                                required
                                tabIndex={2}
                                autoComplete="email"
                                name="email"
                                placeholder="email@example.com"
                                className={fieldInputClasses}
                            />
                            <InputError message={errors.email} />
                        </div>

                        <div className="grid gap-2">
                            <Label htmlFor="password">Password</Label>
                            <PasswordInput
                                id="password"
                                required
                                tabIndex={3}
                                autoComplete="new-password"
                                name="password"
                                placeholder="Password"
                                passwordrules={passwordRules}
                                className={fieldInputClasses}
                            />
                            <InputError message={errors.password} />
                        </div>

                        <div className="grid gap-2">
                            <Label htmlFor="password_confirmation">
                                Confirm password
                            </Label>
                            <PasswordInput
                                id="password_confirmation"
                                required
                                tabIndex={4}
                                autoComplete="new-password"
                                name="password_confirmation"
                                placeholder="Confirm password"
                                passwordrules={passwordRules}
                                className={fieldInputClasses}
                            />
                            <InputError
                                message={errors.password_confirmation}
                            />
                        </div>

                        <Button
                            type="submit"
                            className={cn(
                                'mt-2 h-11 w-full',
                                buttonClasses[variant],
                            )}
                            tabIndex={5}
                            data-test="register-user-button"
                        >
                            {processing && <Spinner />}
                            Create account
                        </Button>
                    </div>

                    <p className="text-center text-sm text-muted-foreground">
                        Already have an account?{' '}
                        <Link
                            href={loginHref}
                            className="font-medium text-primary hover:underline"
                            tabIndex={6}
                        >
                            Log in
                        </Link>
                    </p>
                </>
            )}
        </Form>
    );
}
