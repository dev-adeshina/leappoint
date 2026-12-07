import { Head, Link } from '@inertiajs/react';
import { CheckCircle2, ShieldAlert } from 'lucide-react';
import { useState } from 'react';
import type { FormEvent } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';

/**
 * Admin accounts are never self-registered — they are provisioned by the
 * platform owner (PRD §8.1/§8.12). This separate admin sign-up page is
 * therefore an access-request form: in the prototype it records the
 * request locally and confirms receipt; the backend phase stores it as
 * a support/onboarding request for the platform owner to action.
 */
export default function AdminRegister() {
    const [submitted, setSubmitted] = useState(false);

    const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
        event.preventDefault();
        setSubmitted(true);
    };

    return (
        <>
            <Head title="Request admin access" />
            <div className="mb-8">
                <h1 className="text-3xl font-semibold tracking-tight">
                    Request admin access
                </h1>
                <p className="mt-2 text-sm text-pretty text-muted-foreground">
                    Administrator accounts are created{' '}
                    <strong className="text-foreground">
                        by the platform owner
                    </strong>{' '}
                    — they cannot be self-registered. Tell us who you are and
                    why you need access.
                </p>
            </div>

            {submitted ? (
                <div className="flex flex-col items-start gap-3 rounded-xl border border-emerald-300 bg-emerald-50 px-4 py-4 dark:border-emerald-800 dark:bg-emerald-950">
                    <p className="flex items-center gap-2 font-medium text-emerald-900 dark:text-emerald-100">
                        <CheckCircle2
                            aria-hidden="true"
                            className="size-5 shrink-0"
                        />
                        Request noted
                    </p>
                    <p className="text-sm text-pretty text-emerald-800 dark:text-emerald-200">
                        This prototype does not create an account. The platform
                        owner reviews requests and provisions approved
                        administrators, who then sign in on this page.
                    </p>
                    <Button variant="outline" size="sm" asChild>
                        <Link href="/admin/login">Back to admin log in</Link>
                    </Button>
                </div>
            ) : (
                <>
                    <p className="mb-6 flex items-start gap-2.5 rounded-xl border border-amber-300 bg-amber-50 px-4 py-3 text-sm text-amber-900 dark:border-amber-800 dark:bg-amber-950 dark:text-amber-100">
                        <ShieldAlert
                            aria-hidden="true"
                            className="mt-0.5 size-4.5 shrink-0"
                        />
                        Never share passwords or access codes in this form.
                    </p>

                    <form
                        onSubmit={handleSubmit}
                        className="flex flex-col gap-5"
                    >
                        <div className="grid gap-2">
                            <Label htmlFor="admin-request-name">
                                Full name
                            </Label>
                            <Input
                                id="admin-request-name"
                                name="name"
                                required
                                autoFocus
                                autoComplete="name"
                                placeholder="Full name"
                                className="h-11 rounded-lg bg-white"
                            />
                        </div>
                        <div className="grid gap-2">
                            <Label htmlFor="admin-request-email">
                                Work email
                            </Label>
                            <Input
                                id="admin-request-email"
                                type="email"
                                name="email"
                                required
                                autoComplete="email"
                                placeholder="you@company.example"
                                className="h-11 rounded-lg bg-white"
                            />
                        </div>
                        <div className="grid gap-2">
                            <Label htmlFor="admin-request-role">
                                Role requested
                            </Label>
                            <select
                                id="admin-request-role"
                                name="role"
                                required
                                defaultValue="support_agent"
                                className="h-11 w-full rounded-lg border border-input bg-white px-3 text-sm shadow-sm outline-none focus-visible:ring-[3px] focus-visible:ring-ring"
                            >
                                <option value="support_agent">
                                    Support agent
                                </option>
                                <option value="administrator">
                                    Administrator
                                </option>
                            </select>
                        </div>
                        <div className="grid gap-2">
                            <Label htmlFor="admin-request-reason">
                                Why do you need access?
                            </Label>
                            <textarea
                                id="admin-request-reason"
                                name="reason"
                                required
                                rows={4}
                                placeholder="e.g. Joining the support team to review provider applications…"
                                className="w-full rounded-lg border border-input bg-white px-3 py-2 text-sm shadow-sm outline-none placeholder:text-muted-foreground focus-visible:ring-[3px] focus-visible:ring-ring"
                            />
                        </div>
                        <Button
                            type="submit"
                            className="mt-2 h-11 w-full bg-[#111317] text-white shadow-[3px_3px_0_0_var(--bauhaus-yellow)] hover:bg-[#33302A]"
                        >
                            Submit access request
                        </Button>
                    </form>

                    <p className="mt-6 text-center text-sm text-muted-foreground">
                        Already provisioned?{' '}
                        <Link
                            href="/admin/login"
                            className="font-medium text-primary hover:underline"
                        >
                            Log in
                        </Link>
                    </p>
                </>
            )}
        </>
    );
}
