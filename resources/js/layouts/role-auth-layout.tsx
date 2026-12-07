import { Link, usePage } from '@inertiajs/react';
import {
    Briefcase,
    CalendarCheck2,
    PlaneTakeoff,
    FolderOpen,
    ListChecks,
    MessagesSquare,
    Plane,
    ScrollText,
    ShieldCheck,
    UserRound,
} from 'lucide-react';
import type { LucideIcon } from 'lucide-react';
import type { ReactNode } from 'react';
import { AirplaneWatermark } from '@/components/marketplace/airplane-watermark';
import { FibonacciSpiral } from '@/components/marketplace/fibonacci-spiral';
import { cn } from '@/lib/utils';

type AuthVariant = 'customer' | 'provider' | 'admin';

interface VariantConfig {
    label: string;
    headline: string;
    intro: string;
    accentClass: string;
    bullets: { icon: LucideIcon; tileClass: string; text: string }[];
}

const variantConfig: Record<AuthVariant, VariantConfig> = {
    customer: {
        label: 'Customer',
        headline: 'Your journeys, in one account',
        intro: 'Track cases, book consultations and message your providers.',
        accentClass: 'bg-bauhaus-red',
        bullets: [
            {
                icon: FolderOpen,
                tileClass: 'bg-bauhaus-red',
                text: 'Follow every service order milestone by milestone',
            },
            {
                icon: CalendarCheck2,
                tileClass: 'bg-bauhaus-blue',
                text: 'Book free or paid consultations in your timezone',
            },
            {
                icon: MessagesSquare,
                tileClass: 'bg-mid-teal',
                text: 'Message providers inside the case you are discussing',
            },
        ],
    },
    provider: {
        label: 'Provider',
        headline: 'Offer your expertise, grow your practice',
        intro: 'Publish services, manage cases and book travel for clients.',
        accentClass: 'bg-bauhaus-yellow',
        bullets: [
            {
                icon: Briefcase,
                tileClass: 'bg-bauhaus-yellow',
                text: 'List services with clear scope, pricing and terms',
            },
            {
                icon: ListChecks,
                tileClass: 'bg-bauhaus-red',
                text: 'Run cases with templates, milestones and team access',
            },
            {
                icon: Plane,
                tileClass: 'bg-bauhaus-blue',
                text: 'Search and book flights or hotels on behalf of clients',
            },
        ],
    },
    admin: {
        label: 'Admin',
        headline: 'Platform operations',
        intro: 'Review providers, support users and keep the marketplace safe.',
        accentClass: 'bg-bauhaus-blue',
        bullets: [
            {
                icon: ShieldCheck,
                tileClass: 'bg-bauhaus-blue',
                text: 'Approve providers before their profiles go public',
            },
            {
                icon: MessagesSquare,
                tileClass: 'bg-bauhaus-red',
                text: 'Handle support cases, reports and disputes',
            },
            {
                icon: ScrollText,
                tileClass: 'bg-bauhaus-yellow',
                text: 'Every important action is recorded in the audit log',
            },
        ],
    },
};

/**
 * The Admin portal is deliberately not listed here: admins reach it
 * directly at /admin/login, it is never advertised to signed-out visitors.
 */
const switcherItems: { variant: AuthVariant; label: string }[] = [
    { variant: 'customer', label: 'Customer' },
    { variant: 'provider', label: 'Provider' },
];

function variantFromPath(path: string): AuthVariant {
    if (path.startsWith('/provider/')) {
        return 'provider';
    }

    if (path.startsWith('/admin/')) {
        return 'admin';
    }

    return 'customer';
}

/**
 * Split-screen shell for the separate customer / provider / admin
 * login and sign-up pages. The left panel carries the service identity;
 * the right panel hosts the form. All variants authenticate through the
 * same Fortify backend (see FortifyServiceProvider) — the separation is
 * in entry point, copy, and post-login workspace (backend Phase 1).
 */
export default function RoleAuthLayout({ children }: { children: ReactNode }) {
    const { url } = usePage();
    const path = url.split('?')[0];
    const variant = variantFromPath(path);
    const config = variantConfig[variant];
    const suffix = path.includes('register') ? 'register' : 'login';

    return (
        <div className="compact-controls flex min-h-screen flex-col">
            <div className="grid flex-1 lg:grid-cols-[1.618fr_1fr]">
                <aside className="relative hidden flex-col overflow-hidden bg-[#111317] p-[34px] text-white lg:flex xl:p-[55px]">
                    <span
                        aria-hidden="true"
                        className="absolute inset-x-0 top-0 flex h-2"
                    >
                        <span className="flex-1 bg-bauhaus-red" />
                        <span className="flex-1 bg-bauhaus-yellow" />
                        <span className="flex-1 bg-bauhaus-blue" />
                    </span>
                    <AirplaneWatermark className="pointer-events-none absolute -right-12 -bottom-16 size-96 rotate-45 text-white opacity-[0.07]" />
                    <FibonacciSpiral className="pointer-events-none absolute -bottom-10 -left-10 w-[420px] text-white opacity-[0.12]" />

                    <Link
                        href="/"
                        aria-label="Leappoint home"
                        className="relative flex w-fit items-center gap-2.5"
                    >
                        <span className="flex size-10 items-center justify-center rounded-sharp bg-bauhaus-blue text-white shadow-[3px_3px_0_0_rgba(255,255,255,0.35)]">
                            <PlaneTakeoff
                                aria-hidden="true"
                                className="size-5"
                            />
                        </span>
                        <span className="leading-tight">
                            <span className="block font-semibold">
                                Leappoint
                            </span>
                            <span className="block text-xs text-steel-muted">
                                Travel Services Marketplace
                            </span>
                        </span>
                    </Link>

                    <div className="relative mt-auto mb-auto max-w-md pt-[55px]">
                        <p className="flex items-center gap-2.5 text-xs font-bold tracking-[0.22em] uppercase">
                            <span
                                aria-hidden="true"
                                className={cn(
                                    'size-3 rounded-[2px]',
                                    config.accentClass,
                                )}
                            />
                            {config.label} account
                        </p>
                        <h2 className="mt-4 text-4xl leading-[1.08] font-semibold tracking-tight text-balance">
                            {config.headline}
                        </h2>
                        <p className="mt-3 text-steel-muted">{config.intro}</p>
                        <ul className="mt-8 flex flex-col gap-3">
                            {config.bullets.map((bullet) => (
                                <li
                                    key={bullet.text}
                                    className="flex items-center gap-3 rounded-sharp border border-white/15 bg-white/5 px-4 py-3"
                                >
                                    <span
                                        className={cn(
                                            'flex size-9 shrink-0 items-center justify-center rounded-sharp text-white',
                                            bullet.tileClass,
                                            bullet.tileClass ===
                                                'bg-bauhaus-yellow' &&
                                                'text-[#111317]',
                                        )}
                                    >
                                        <bullet.icon
                                            aria-hidden="true"
                                            className="size-4.5"
                                        />
                                    </span>
                                    <span className="text-sm text-pretty">
                                        {bullet.text}
                                    </span>
                                </li>
                            ))}
                        </ul>
                    </div>

                    <p className="relative flex items-center gap-2 text-xs text-steel-muted">
                        <UserRound aria-hidden="true" className="size-3.5" />
                        Providers offer assistance — authorities make visa
                        decisions. No outcome is ever guaranteed.
                    </p>
                </aside>

                <main className="light-panel flex items-center justify-center bg-white p-6 sm:p-10">
                    <div className="w-full max-w-md">
                        <Link
                            href="/"
                            aria-label="Leappoint home"
                            className="mb-6 flex items-center gap-2.5 lg:hidden"
                        >
                            <span className="flex size-10 items-center justify-center rounded-sharp bg-bauhaus-blue text-white shadow-[3px_3px_0_0_var(--ink)]">
                                <PlaneTakeoff
                                    aria-hidden="true"
                                    className="size-5"
                                />
                            </span>
                            <span className="leading-tight">
                                <span className="block font-semibold text-[#111317]">
                                    Leappoint
                                </span>
                                <span className="block text-xs text-muted-foreground">
                                    {config.label} account
                                </span>
                            </span>
                        </Link>

                        <nav
                            aria-label="Switch account type"
                            className="mb-8 inline-flex rounded-lg bg-muted p-1"
                        >
                            {switcherItems.map((item) => (
                                <Link
                                    key={item.variant}
                                    href={`/${item.variant}/${suffix}`}
                                    aria-current={
                                        item.variant === variant
                                            ? 'page'
                                            : undefined
                                    }
                                    className={cn(
                                        'rounded-md px-3.5 py-1.5 text-sm font-medium transition-colors',
                                        item.variant === variant
                                            ? 'bg-[#111317] text-white shadow-sm'
                                            : 'text-muted-foreground hover:text-foreground',
                                    )}
                                >
                                    {item.label}
                                </Link>
                            ))}
                        </nav>

                        {children}
                    </div>
                </main>
            </div>
        </div>
    );
}
