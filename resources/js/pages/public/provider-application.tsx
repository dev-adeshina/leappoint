import { Form, Head, Link, usePage } from '@inertiajs/react';
import { CheckCircle2, Circle, CircleDot, Info } from 'lucide-react';
import { useState } from 'react';
import { PageHeader } from '@/components/marketplace/page-header';
import { StatusBadge } from '@/components/marketplace/status-badge';
import { Button } from '@/components/ui/button';
import {
    Card,
    CardContent,
    CardDescription,
    CardHeader,
    CardTitle,
} from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Spinner } from '@/components/ui/spinner';
import { cn } from '@/lib/utils';

const inputClasses = 'h-11 rounded-lg bg-background text-foreground';
const textareaClasses =
    'border-input bg-background text-foreground placeholder:text-muted-foreground focus-visible:ring-ring w-full rounded-lg border px-3 py-2 text-sm shadow-sm outline-none focus-visible:ring-[3px]';
const selectClasses =
    'border-input focus-visible:ring-ring h-11 w-full rounded-lg border bg-background px-3 text-sm text-foreground shadow-sm outline-none focus-visible:ring-[3px]';

function FieldError({ message }: { message?: string }) {
    if (!message) {
        return null;
    }

    return (
        <p role="alert" className="text-sm text-red-600 dark:text-red-400">
            {message}
        </p>
    );
}

const reviewSteps = [
    {
        icon: CheckCircle2,
        iconClass: 'text-emerald-600 dark:text-emerald-400',
        title: 'Application submitted',
        description: 'We have received your details.',
    },
    {
        icon: CircleDot,
        iconClass: 'text-blue-600 dark:text-blue-400',
        title: 'Under review',
        description: 'We check the business details you provided.',
    },
    {
        icon: Circle,
        iconClass: 'text-muted-foreground',
        title: 'Decision',
        description:
            'Approved providers can complete and publish their profile. Approval is never presented as an official endorsement.',
    },
];

export default function ProviderApplication({
    application,
}: {
    application: {
        reference: string;
        businessName: string;
        status: string;
    } | null;
}) {
    const { url } = usePage();
    const presetStatus = new URLSearchParams(url.split('?')[1] ?? '').get(
        'status',
    );
    const [view, setView] = useState<'form' | 'status'>(
        application || presetStatus === 'pending' ? 'status' : 'form',
    );
    const reference = application?.reference ?? 'APP-2026-0987';
    const businessName = application?.businessName ?? 'Your business';

    return (
        <>
            <Head title="Become a provider" />
            <div className="mx-auto flex max-w-[1280px] flex-col gap-6 px-6 py-10 sm:px-8 lg:py-14">
                <PageHeader
                    title="Become a provider"
                    description="Apply to offer travel or visa services on Leappoint. Your profile is only published after your application is reviewed and approved."
                />

                {view === 'status' ? (
                    <div className="grid items-start gap-6 lg:grid-cols-[1.618fr_1fr]">
                        <Card className="py-0">
                            <CardHeader className="gap-2 px-5 pt-5 pb-2">
                                <div className="flex flex-wrap items-center gap-2">
                                    <CardTitle>Application status</CardTitle>
                                    <StatusBadge
                                        status={
                                            application?.status ?? 'pending'
                                        }
                                    />
                                </div>
                                <CardDescription>
                                    Reference <strong>{reference}</strong> ·{' '}
                                    {businessName} · Submitted for review. This
                                    provider is not visible in public search
                                    yet.
                                </CardDescription>
                            </CardHeader>
                            <CardContent className="px-5 pb-6">
                                <ol className="relative flex flex-col gap-6">
                                    {reviewSteps.map((step, index) => (
                                        <li
                                            key={step.title}
                                            className="relative flex gap-3"
                                        >
                                            {index < reviewSteps.length - 1 ? (
                                                <span
                                                    aria-hidden="true"
                                                    className="absolute top-7 left-[11px] h-[calc(100%-12px)] w-px bg-border"
                                                />
                                            ) : null}
                                            <span className="relative z-10 flex size-6 shrink-0 items-center justify-center rounded-full bg-card">
                                                <step.icon
                                                    aria-hidden="true"
                                                    className={cn(
                                                        'size-5',
                                                        step.iconClass,
                                                    )}
                                                />
                                            </span>
                                            <span>
                                                <span className="block font-medium">
                                                    {step.title}
                                                </span>
                                                <span className="block text-sm text-pretty text-muted-foreground">
                                                    {step.description}
                                                </span>
                                            </span>
                                        </li>
                                    ))}
                                </ol>
                                <div className="mt-6 flex flex-wrap gap-2 border-t pt-5">
                                    <Button asChild>
                                        <Link href="/provider/register">
                                            Create your provider account
                                        </Link>
                                    </Button>
                                    <Button variant="outline" asChild>
                                        <Link href="/providers">
                                            Browse providers
                                        </Link>
                                    </Button>
                                </div>
                            </CardContent>
                        </Card>

                        <Card className="py-0 lg:sticky lg:top-24">
                            <CardHeader className="px-5 pt-5 pb-2">
                                <CardTitle className="text-base">
                                    What approval unlocks
                                </CardTitle>
                            </CardHeader>
                            <CardContent className="px-5 pb-5">
                                <ul className="flex flex-col gap-1.5 text-sm text-muted-foreground">
                                    <li>
                                        • A public profile in provider search
                                    </li>
                                    <li>
                                        • Publishing service listings and
                                        consultations
                                    </li>
                                    <li>
                                        • Receiving inquiries and managing cases
                                    </li>
                                    <li>
                                        • Inviting team members with assigned
                                        roles
                                    </li>
                                </ul>
                            </CardContent>
                        </Card>
                    </div>
                ) : (
                    <div className="grid items-start gap-6 lg:grid-cols-[1.618fr_1fr]">
                        <Card className="py-0">
                            <CardHeader className="px-5 pt-5 pb-2">
                                <CardTitle>Provider application</CardTitle>
                                <CardDescription>
                                    Tell us about your practice so we can review
                                    it. Only accurate, checkable claims are
                                    published.
                                </CardDescription>
                            </CardHeader>
                            <CardContent className="px-5 pb-6">
                                <Form
                                    action="/provider-application"
                                    method="post"
                                    disableWhileProcessing
                                    onSuccess={() => setView('status')}
                                    className="flex flex-col gap-5"
                                >
                                    {({ errors, processing }) => (
                                        <>
                                            <div className="grid gap-5 sm:grid-cols-2">
                                                <div className="grid gap-2">
                                                    <Label htmlFor="app-business">
                                                        Business / individual
                                                        name
                                                    </Label>
                                                    <Input
                                                        id="app-business"
                                                        name="businessName"
                                                        required
                                                        placeholder="e.g. Meridian Study Advisors"
                                                        className={inputClasses}
                                                        aria-invalid={Boolean(
                                                            errors.businessName,
                                                        )}
                                                    />
                                                    <FieldError
                                                        message={
                                                            errors.businessName
                                                        }
                                                    />
                                                </div>
                                                <div className="grid gap-2">
                                                    <Label htmlFor="app-type">
                                                        Provider type
                                                    </Label>
                                                    <select
                                                        id="app-type"
                                                        name="providerType"
                                                        className={
                                                            selectClasses
                                                        }
                                                        defaultValue="Consultant"
                                                    >
                                                        <option>
                                                            Consultant
                                                        </option>
                                                        <option>
                                                            Travel agent
                                                        </option>
                                                        <option>
                                                            Tourism agency
                                                        </option>
                                                        <option>
                                                            Other travel
                                                            professional
                                                        </option>
                                                    </select>
                                                </div>
                                            </div>

                                            <div className="grid gap-5 sm:grid-cols-2">
                                                <div className="grid gap-2">
                                                    <Label htmlFor="app-contact">
                                                        Contact name
                                                    </Label>
                                                    <Input
                                                        id="app-contact"
                                                        name="contactName"
                                                        required
                                                        autoComplete="name"
                                                        className={inputClasses}
                                                        aria-invalid={Boolean(
                                                            errors.contactName,
                                                        )}
                                                    />
                                                    <FieldError
                                                        message={
                                                            errors.contactName
                                                        }
                                                    />
                                                </div>
                                                <div className="grid gap-2">
                                                    <Label htmlFor="app-email">
                                                        Work email
                                                    </Label>
                                                    <Input
                                                        id="app-email"
                                                        name="email"
                                                        type="email"
                                                        required
                                                        autoComplete="email"
                                                        placeholder="you@yourbusiness.example"
                                                        className={inputClasses}
                                                        aria-invalid={Boolean(
                                                            errors.email,
                                                        )}
                                                    />
                                                    <FieldError
                                                        message={errors.email}
                                                    />
                                                </div>
                                            </div>

                                            <div className="grid gap-5 sm:grid-cols-2">
                                                <div className="grid gap-2">
                                                    <Label htmlFor="app-locations">
                                                        Operating locations
                                                    </Label>
                                                    <Input
                                                        id="app-locations"
                                                        name="locations"
                                                        placeholder="City, country"
                                                        className={inputClasses}
                                                    />
                                                </div>
                                                <div className="grid gap-2">
                                                    <Label htmlFor="app-hours">
                                                        Operating hours
                                                    </Label>
                                                    <Input
                                                        id="app-hours"
                                                        name="hours"
                                                        placeholder="e.g. Mon–Fri, 9:00–17:30"
                                                        className={inputClasses}
                                                    />
                                                </div>
                                            </div>

                                            <div className="grid gap-5 sm:grid-cols-2">
                                                <div className="grid gap-2">
                                                    <Label htmlFor="app-destinations">
                                                        Destinations supported
                                                    </Label>
                                                    <Input
                                                        id="app-destinations"
                                                        name="destinations"
                                                        placeholder="e.g. United Kingdom, Canada"
                                                        className={inputClasses}
                                                    />
                                                </div>
                                                <div className="grid gap-2">
                                                    <Label htmlFor="app-languages">
                                                        Languages
                                                    </Label>
                                                    <Input
                                                        id="app-languages"
                                                        name="languages"
                                                        placeholder="e.g. English, French"
                                                        className={inputClasses}
                                                    />
                                                </div>
                                            </div>

                                            <div className="grid gap-2">
                                                <Label htmlFor="app-services">
                                                    Services you offer
                                                </Label>
                                                <textarea
                                                    id="app-services"
                                                    name="servicesSummary"
                                                    required
                                                    rows={4}
                                                    placeholder="Which services and destinations will you list? e.g. UK student visa support for applicants from West Africa…"
                                                    className={textareaClasses}
                                                    aria-invalid={Boolean(
                                                        errors.servicesSummary,
                                                    )}
                                                />
                                                <FieldError
                                                    message={
                                                        errors.servicesSummary
                                                    }
                                                />
                                            </div>

                                            <div className="grid gap-2">
                                                <Label htmlFor="app-details">
                                                    Relevant business details
                                                    (optional)
                                                </Label>
                                                <textarea
                                                    id="app-details"
                                                    name="details"
                                                    rows={3}
                                                    placeholder="Anything reviewers should know — years operating, specialisms, registrations…"
                                                    className={textareaClasses}
                                                />
                                            </div>

                                            <div className="flex flex-col gap-2">
                                                <label className="flex items-start gap-2.5 text-sm">
                                                    <input
                                                        type="checkbox"
                                                        name="terms"
                                                        className="mt-0.5 size-4 rounded accent-primary"
                                                        aria-invalid={Boolean(
                                                            errors.terms,
                                                        )}
                                                    />
                                                    I agree to the provider
                                                    terms and policies, and I
                                                    understand profiles are only
                                                    published after review.
                                                </label>
                                                <FieldError
                                                    message={errors.terms}
                                                />
                                            </div>

                                            <Button
                                                type="submit"
                                                disabled={processing}
                                                className="h-11 w-full bg-bauhaus-blue text-white shadow-[3px_3px_0_0_var(--ink)] hover:bg-[#173FA8] sm:w-fit sm:px-8"
                                            >
                                                {processing && <Spinner />}
                                                Submit application
                                            </Button>
                                        </>
                                    )}
                                </Form>
                            </CardContent>
                        </Card>

                        <aside className="flex flex-col gap-4 lg:sticky lg:top-24">
                            <Card className="py-0">
                                <CardHeader className="px-5 pt-5 pb-2">
                                    <CardTitle className="text-base">
                                        How review works
                                    </CardTitle>
                                </CardHeader>
                                <CardContent className="px-5 pb-5">
                                    <ol className="flex list-decimal flex-col gap-1.5 ps-5 text-sm text-muted-foreground">
                                        <li>You submit this application.</li>
                                        <li>
                                            We check the business details you
                                            provided.
                                        </li>
                                        <li>
                                            Approved? Complete your profile and
                                            publish services.
                                        </li>
                                        <li>
                                            Questions? We may request more
                                            information first.
                                        </li>
                                    </ol>
                                </CardContent>
                            </Card>

                            <p className="light-panel flex items-start gap-2 rounded-xl border bg-[#F4F2ED] px-4 py-3 text-sm text-pretty">
                                <Info
                                    aria-hidden="true"
                                    className="mt-0.5 size-4 shrink-0"
                                />
                                Do not claim guaranteed visa outcomes anywhere
                                in your application — providers assist, and the
                                relevant authority makes the decision.
                            </p>

                            <p className="text-sm text-muted-foreground">
                                Already applied?{' '}
                                <Link
                                    href="/provider-application?status=pending"
                                    className="font-medium text-primary hover:underline"
                                >
                                    View a sample pending application
                                </Link>
                            </p>
                        </aside>
                    </div>
                )}
            </div>
        </>
    );
}
