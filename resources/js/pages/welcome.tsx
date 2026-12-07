import { Head, Link, router } from '@inertiajs/react';
import {
    ArrowRight,
    Briefcase,
    Building2,
    CalendarCheck2,
    ClipboardCheck,
    EyeOff,
    ListChecks,
    MessagesSquare,
    Plane,
    Search,
    SearchX,
    ShieldCheck,
} from 'lucide-react';
import type { LucideIcon } from 'lucide-react';
import { useState } from 'react';
import type { FormEvent } from 'react';
import { EmptyState } from '@/components/marketplace/empty-state';
import { ProviderCard } from '@/components/marketplace/provider-card';
import { ServiceCard } from '@/components/marketplace/service-card';
import { cn } from '@/lib/utils';
import type {
    Provider,
    ServiceCategory,
    ServiceListing,
} from '@/types/marketplace';

interface Step {
    icon: LucideIcon;
    tileClass: string;
    title: string;
    description: string;
}

const steps: Step[] = [
    {
        icon: Search,
        tileClass: 'bg-bauhaus-blue',
        title: 'Find a provider',
        description:
            'Browse services by category and destination, and compare what is included and how pricing works before you commit.',
    },
    {
        icon: MessagesSquare,
        tileClass: 'bg-bauhaus-ochre',
        title: 'Inquire and book',
        description:
            'Send an inquiry, request a quote, or book a free or paid consultation with the provider in your timezone.',
    },
    {
        icon: ListChecks,
        tileClass: 'bg-bauhaus-teal',
        title: 'Track your case',
        description:
            'Follow progress step by step, see what is being asked of you, and message your provider in the same place.',
    },
];

const heroSpecs: { icon: LucideIcon; tileClass: string; title: string }[] = [
    {
        icon: ShieldCheck,
        tileClass: 'bg-bauhaus-red',
        title: 'Approved providers only',
    },
    {
        icon: ListChecks,
        tileClass: 'bg-bauhaus-blue',
        title: 'Track every milestone',
    },
    {
        icon: CalendarCheck2,
        tileClass: 'bg-bauhaus-ochre',
        title: 'Free or paid consultations',
    },
];

const darkFeatures: {
    icon: LucideIcon;
    iconClass: string;
    title: string;
    description: string;
}[] = [
    {
        icon: EyeOff,
        iconClass: 'text-bauhaus-red',
        title: 'Privacy by design',
        description:
            'Provider-internal notes are separated from customer-visible updates and filtered server-side.',
    },
    {
        icon: ClipboardCheck,
        iconClass: 'text-bauhaus-ochre',
        title: 'Accurate verification',
        description:
            'We describe exactly which checks a provider passed — never an implied official endorsement.',
    },
    {
        icon: ListChecks,
        iconClass: 'text-bauhaus-blue',
        title: 'Clear next steps',
        description:
            'When something is waiting on you, it says so plainly — with what to send in the same thread.',
    },
];

const RED = '#DC2626';

const fuselageRibs: [number, number, number][] = [
    [-260, 5, 18],
    [-210, 6, 26],
    [-160, 7, 33],
    [-110, 7, 34],
    [-60, 7, 34],
    [-10, 7, 34],
    [40, 7, 34],
    [90, 7, 34],
    [140, 7, 34],
    [190, 7, 34],
    [240, 7, 33],
    [290, 6, 28],
    [340, 5, 20],
    [380, 4, 11],
];

const wingRibs: [number, number, number, number][] = [
    [68, 72, -16, 72],
    [44, 108, -28, 108],
    [18, 145, -42, 145],
    [-8, 182, -56, 182],
    [-32, 218, -72, 218],
    [-54, 254, -88, 254],
    [-68, 282, -104, 282],
];

/** Skeletal aircraft blueprint backdrop for the hero (decorative). */
function HeroBlueprint({ dark = false }: { dark?: boolean }) {
    const BLUE = dark ? '#6EA8FF' : '#1D4ED8';
    const op = (value: number) => (dark ? Math.min(0.95, value * 3.5) : value);

    return (
        <svg
            viewBox="0 0 1440 760"
            preserveAspectRatio={dark ? 'xMidYMid meet' : 'xMidYMid slice'}
            fill="none"
            xmlns="http://www.w3.org/2000/svg"
            className="h-full w-full"
        >
            <line
                x1="720"
                y1="0"
                x2="720"
                y2="760"
                stroke={BLUE}
                strokeOpacity={op(0.06)}
            />
            <line
                x1="0"
                y1="360"
                x2="1440"
                y2="360"
                stroke={BLUE}
                strokeOpacity={op(0.06)}
            />
            <circle
                cx="720"
                cy="360"
                r="300"
                stroke={BLUE}
                strokeOpacity={op(0.08)}
                strokeDasharray="4 6"
            />
            <circle
                cx="720"
                cy="360"
                r="480"
                stroke={BLUE}
                strokeOpacity={op(0.05)}
            />
            <rect
                x="64"
                y="56"
                width="12"
                height="12"
                fill={RED}
                fillOpacity="0.65"
            />
            <rect
                x="1364"
                y="56"
                width="12"
                height="12"
                fill="#D97706"
                fillOpacity="0.65"
            />
            <path
                d="M-80 640C290 520 600 395 1040 185"
                stroke={BLUE}
                strokeOpacity={op(0.11)}
                strokeWidth="1.5"
                strokeDasharray="6 10"
                strokeLinecap="round"
            />

            <g transform="translate(760 280) rotate(-24)">
                <line
                    x1="-420"
                    y1="0"
                    x2="460"
                    y2="0"
                    stroke={BLUE}
                    strokeOpacity={op(0.14)}
                    strokeDasharray="10 6"
                />
                <path
                    d="M-320 0C-320 -18 -260 -32 -160 -34H230C310 -34 385 -18 415 0C385 18 310 34 230 34H-160C-260 32 -320 18 -320 0Z"
                    stroke={BLUE}
                    strokeOpacity={op(0.2)}
                    strokeWidth="1.5"
                />
                {([-11, 11, -22, 22] as const).map((y) => (
                    <line
                        key={y}
                        x1={Math.abs(y) === 11 ? -290 : -240}
                        y1={y}
                        x2={Math.abs(y) === 11 ? 270 : 240}
                        y2={y}
                        stroke={BLUE}
                        strokeOpacity={op(0.12)}
                        strokeWidth="0.9"
                    />
                ))}
                {fuselageRibs.map(([cx, rx, ry]) => (
                    <ellipse
                        key={cx}
                        cx={cx}
                        cy="0"
                        rx={rx}
                        ry={ry}
                        stroke={BLUE}
                        strokeOpacity={op(0.15)}
                    />
                ))}

                {([1, -1] as const).map((side) => (
                    <g key={side}>
                        <path
                            d={
                                side === 1
                                    ? 'M125 34L-75 310L-118 310L-5 34'
                                    : 'M125 -34L-75 -310L-118 -310L-5 -34'
                            }
                            stroke={BLUE}
                            strokeOpacity={op(0.2)}
                            strokeWidth="1.5"
                        />
                        <line
                            x1="92"
                            y1={side * 34}
                            x2="-86"
                            y2={side * 310}
                            stroke={BLUE}
                            strokeOpacity={op(0.14)}
                        />
                        <line
                            x1="42"
                            y1={side * 34}
                            x2="-102"
                            y2={side * 310}
                            stroke={BLUE}
                            strokeOpacity={op(0.14)}
                        />
                        {wingRibs.map(([x1, y1, x2]) => (
                            <line
                                key={`${side}-${y1}`}
                                x1={x1}
                                y1={side * y1}
                                x2={x2}
                                y2={side * y1}
                                stroke={BLUE}
                                strokeOpacity={op(0.12)}
                            />
                        ))}
                    </g>
                ))}

                <rect
                    x="28"
                    y="-138"
                    width="66"
                    height="24"
                    rx="8"
                    stroke={BLUE}
                    strokeOpacity={op(0.18)}
                    strokeWidth="1.2"
                />
                <line
                    x1="44"
                    y1="-138"
                    x2="44"
                    y2="-114"
                    stroke={BLUE}
                    strokeOpacity={op(0.14)}
                />
                <line
                    x1="72"
                    y1="-138"
                    x2="72"
                    y2="-114"
                    stroke={BLUE}
                    strokeOpacity={op(0.14)}
                />
                <rect
                    x="28"
                    y="114"
                    width="66"
                    height="24"
                    rx="8"
                    stroke={BLUE}
                    strokeOpacity={op(0.18)}
                    strokeWidth="1.2"
                />
                <line
                    x1="44"
                    y1="114"
                    x2="44"
                    y2="138"
                    stroke={BLUE}
                    strokeOpacity={op(0.14)}
                />
                <line
                    x1="72"
                    y1="114"
                    x2="72"
                    y2="138"
                    stroke={BLUE}
                    strokeOpacity={op(0.14)}
                />

                <path
                    d="M-215 -18L-318 -118L-346 -118L-278 -14"
                    stroke={BLUE}
                    strokeOpacity={op(0.2)}
                    strokeWidth="1.4"
                />
                <line
                    x1="-242"
                    y1="-18"
                    x2="-328"
                    y2="-118"
                    stroke={BLUE}
                    strokeOpacity={op(0.12)}
                />
                <line
                    x1="-256"
                    y1="-48"
                    x2="-296"
                    y2="-48"
                    stroke={BLUE}
                    strokeOpacity={op(0.11)}
                />
                <line
                    x1="-282"
                    y1="-78"
                    x2="-316"
                    y2="-78"
                    stroke={BLUE}
                    strokeOpacity={op(0.11)}
                />
                <path
                    d="M-215 18L-318 118L-346 118L-278 14"
                    stroke={BLUE}
                    strokeOpacity={op(0.2)}
                    strokeWidth="1.4"
                />
                <line
                    x1="-242"
                    y1="18"
                    x2="-328"
                    y2="118"
                    stroke={BLUE}
                    strokeOpacity={op(0.12)}
                />
                <line
                    x1="-256"
                    y1="48"
                    x2="-296"
                    y2="48"
                    stroke={BLUE}
                    strokeOpacity={op(0.11)}
                />
                <line
                    x1="-282"
                    y1="78"
                    x2="-316"
                    y2="78"
                    stroke={BLUE}
                    strokeOpacity={op(0.11)}
                />

                <circle
                    cx="0"
                    cy="0"
                    r="14"
                    stroke={BLUE}
                    strokeOpacity={op(0.16)}
                />
                <circle
                    cx="0"
                    cy="0"
                    r="4"
                    stroke={RED}
                    strokeOpacity={op(0.45)}
                />
            </g>
        </svg>
    );
}

function SectionHeader({
    eyebrow,
    chipClass,
    title,
    description,
    href,
    ctaLabel,
    headingId,
}: {
    eyebrow: string;
    chipClass: string;
    title: string;
    description: string;
    href?: string;
    ctaLabel?: string;
    headingId: string;
}) {
    return (
        <div className="flex flex-col justify-between gap-4 border-b border-chalk-border pb-6 md:flex-row md:items-end">
            <div className="flex max-w-2xl flex-col gap-2">
                <div className="flex items-center gap-2">
                    <span
                        aria-hidden="true"
                        className={cn('size-3', chipClass)}
                    />
                    <span className="font-mono text-mono-md text-ink-muted uppercase">
                        {eyebrow}
                    </span>
                </div>
                <h2
                    id={headingId}
                    className="font-headline text-headline-lg-mobile text-balance text-ink md:text-headline-lg"
                >
                    {title}
                </h2>
                <p className="font-body text-body-md text-pretty text-ink-muted">
                    {description}
                </p>
            </div>
            {href && ctaLabel ? (
                <Link
                    href={href}
                    className="inline-flex shrink-0 items-center gap-2 self-start rounded-full border border-ink bg-chalk-card px-5 py-2.5 font-label text-label-lg text-ink transition-colors hover:bg-ink hover:text-chalk-card md:self-auto"
                >
                    <span>{ctaLabel}</span>
                    <ArrowRight aria-hidden="true" className="size-4" />
                </Link>
            ) : null}
        </div>
    );
}

type SearchMode = 'services' | 'flights';

export default function Welcome({
    featuredServices,
    categories,
    providers,
}: {
    featuredServices: ServiceListing[];
    categories: ServiceCategory[];
    providers: (Provider & { listingsCount: number })[];
}) {
    const [query, setQuery] = useState('');
    const [mode, setMode] = useState<SearchMode>('services');

    const handleSearch = (event: FormEvent) => {
        event.preventDefault();

        if (mode === 'flights') {
            router.get('/flights');
            return;
        }

        router.get('/services', query.trim() ? { q: query.trim() } : {});
    };

    const tabClasses = (active: boolean) =>
        cn(
            'inline-flex items-center gap-2 rounded-full px-5 py-2 font-label text-label-lg transition-colors',
            active
                ? 'bg-bauhaus-blue text-white'
                : 'bg-transparent text-ink-muted hover:text-ink',
        );

    return (
        <>
            <Head title="Find travel and visa help" />
            <div className="light-panel template-palette bg-white font-body text-ink antialiased">
                {/* Hero */}
                <section
                    id="hero-search"
                    aria-labelledby="hero-heading"
                    className="hero-light-vignette relative overflow-hidden border-b border-chalk-border pt-14 pb-16 text-ink md:pt-20 md:pb-24"
                >
                    <div
                        aria-hidden="true"
                        className="pointer-events-none absolute inset-0 overflow-hidden"
                    >
                        <HeroBlueprint />
                    </div>

                    <div className="relative z-10 mx-auto flex max-w-7xl flex-col items-center gap-8 px-gutter-lg text-center">
                        <div className="inline-flex items-center gap-3 rounded-full border border-chalk-border bg-chalk-card px-4 py-1.5 shadow-sm">
                            <span
                                aria-hidden="true"
                                className="size-2.5 rounded-full bg-bauhaus-red"
                            />
                            <span className="font-mono text-mono-md text-ink uppercase">
                                Travel services marketplace
                            </span>
                        </div>

                        <div className="flex max-w-3xl flex-col items-center gap-4">
                            <h1
                                id="hero-heading"
                                className="font-display text-display-lg-mobile text-balance text-ink md:text-display-lg"
                            >
                                Expert help for every journey ahead
                            </h1>
                            <p className="max-w-2xl font-body text-body-lg text-pretty text-ink-muted">
                                Find independent travel and visa-service
                                providers, book a consultation, and track your
                                case step by step — or search flights and book
                                directly, without an agent.
                            </p>
                        </div>

                        <div className="flex w-full max-w-3xl flex-col gap-3">
                            <div className="flex flex-wrap items-center justify-between gap-3 px-1">
                                <div
                                    role="tablist"
                                    aria-label="Search mode"
                                    className="inline-flex items-center rounded-full border border-chalk-border bg-chalk-dim p-1"
                                >
                                    <button
                                        id="tab-services"
                                        role="tab"
                                        aria-selected={mode === 'services'}
                                        type="button"
                                        onClick={() => setMode('services')}
                                        className={tabClasses(
                                            mode === 'services',
                                        )}
                                    >
                                        <Briefcase
                                            aria-hidden="true"
                                            className="size-4"
                                        />
                                        <span>Services</span>
                                    </button>
                                    <button
                                        id="tab-flights"
                                        role="tab"
                                        aria-selected={mode === 'flights'}
                                        type="button"
                                        onClick={() => setMode('flights')}
                                        className={tabClasses(
                                            mode === 'flights',
                                        )}
                                    >
                                        <Plane
                                            aria-hidden="true"
                                            className="size-4"
                                        />
                                        <span>Flights</span>
                                    </button>
                                </div>
                                <span className="font-mono text-mono-md text-ink-muted">
                                    {mode === 'services'
                                        ? 'From approved providers'
                                        : 'Direct or via your provider'}
                                </span>
                            </div>

                            <form
                                role="search"
                                aria-label="Search Leappoint"
                                onSubmit={handleSearch}
                                className="flex w-full flex-col items-stretch gap-2 rounded-[28px] border border-chalk-border bg-chalk-card p-2 shadow-sm sm:flex-row sm:items-center sm:rounded-full"
                            >
                                <div className="flex flex-1 items-center gap-3 pl-4">
                                    <Search
                                        aria-hidden="true"
                                        className="size-5 shrink-0 text-ink-muted"
                                    />
                                    <label
                                        htmlFor="hero-search-input"
                                        className="sr-only"
                                    >
                                        Search services or destinations
                                    </label>
                                    <input
                                        id="hero-search-input"
                                        type="search"
                                        value={query}
                                        onChange={(event) =>
                                            setQuery(event.target.value)
                                        }
                                        placeholder={
                                            mode === 'services'
                                                ? "Search services or destinations — try 'student visa'"
                                                : "Search routes or cities — try 'London to Toronto'"
                                        }
                                        className="w-full border-0 bg-transparent py-2 font-body text-body-md text-ink outline-none placeholder:text-ink-muted focus:ring-0"
                                    />
                                </div>
                                <button
                                    type="submit"
                                    className="inline-flex shrink-0 items-center justify-center gap-2 rounded-full bg-bauhaus-red px-7 py-3.5 font-label text-label-lg text-white transition-opacity hover:opacity-90"
                                >
                                    {mode === 'services'
                                        ? 'Search services'
                                        : 'Search flights'}
                                </button>
                            </form>

                            {mode === 'services' && categories.length > 0 ? (
                                <div className="flex flex-wrap items-center justify-center gap-2 pt-2">
                                    <span className="mr-1 font-mono text-mono-md text-ink-muted">
                                        Popular:
                                    </span>
                                    {categories.map((category) => (
                                        <Link
                                            key={category.id}
                                            href={`/services?category=${encodeURIComponent(category.name)}`}
                                            className="rounded-full border border-chalk-border bg-chalk-card px-4 py-1.5 font-label text-label-md text-ink transition-colors hover:border-bauhaus-blue"
                                        >
                                            {category.name}
                                        </Link>
                                    ))}
                                </div>
                            ) : null}
                        </div>

                        <div className="mt-2 grid w-full max-w-xl grid-cols-1 border border-chalk-border bg-chalk-card text-left md:grid-cols-3">
                            {heroSpecs.map((spec, index) => (
                                <div
                                    key={spec.title}
                                    className={cn(
                                        'flex items-center gap-2 px-3 py-2.5',
                                        index < heroSpecs.length - 1 &&
                                            'border-b border-chalk-border md:border-r md:border-b-0',
                                    )}
                                >
                                    <span
                                        aria-hidden="true"
                                        className={cn(
                                            'flex size-5 shrink-0 items-center justify-center text-white',
                                            spec.tileClass,
                                        )}
                                    >
                                        <spec.icon className="size-3.5" />
                                    </span>
                                    <h2 className="font-label text-label-sm text-ink">
                                        {spec.title}
                                    </h2>
                                </div>
                            ))}
                        </div>
                    </div>
                </section>

                {/* Featured services */}
                <section
                    id="featured-services"
                    aria-labelledby="featured-services-heading"
                    className="border-b border-chalk-border bg-white py-16 md:py-24"
                >
                    <div className="mx-auto flex max-w-7xl flex-col gap-10 px-gutter-lg">
                        <SectionHeader
                            eyebrow="Published listings"
                            chipClass="bg-bauhaus-blue"
                            title="Featured services"
                            description="Published listings from approved providers. Scope, pricing method and terms are shown before you inquire."
                            href="/services"
                            ctaLabel="Browse all services"
                            headingId="featured-services-heading"
                        />
                        {featuredServices.length > 0 ? (
                            <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
                                {featuredServices.map((service) => (
                                    <ServiceCard
                                        key={service.id}
                                        service={service}
                                    />
                                ))}
                            </div>
                        ) : (
                            <EmptyState
                                icon={SearchX}
                                className="rounded-sharp border-chalk-border bg-chalk-card [&>p:first-of-type]:font-title [&>p:first-of-type]:text-title-md [&>p:first-of-type]:text-ink [&>p:last-of-type]:font-body [&>p:last-of-type]:text-body-md [&>p:last-of-type]:text-ink-muted"
                                title="No featured services yet"
                                description="Published services from approved providers will appear here."
                                action={
                                    <Link
                                        href="/services"
                                        className="inline-flex items-center gap-2 rounded-full border border-ink bg-chalk-card px-5 py-2.5 font-label text-label-lg text-ink transition-colors hover:bg-ink hover:text-chalk-card"
                                    >
                                        Browse all services
                                        <ArrowRight
                                            aria-hidden="true"
                                            className="size-4"
                                        />
                                    </Link>
                                }
                            />
                        )}
                    </div>
                </section>

                {/* Approved providers */}
                <section
                    id="approved-providers"
                    aria-labelledby="approved-providers-heading"
                    className="border-b border-chalk-border bg-chalk-dim py-16 md:py-24"
                >
                    <div className="mx-auto flex max-w-7xl flex-col gap-10 px-gutter-lg">
                        <SectionHeader
                            eyebrow="Vetted directory"
                            chipClass="bg-bauhaus-ochre"
                            title="Approved providers"
                            description="Independent consultants, travel agents and tourism agencies whose profiles passed application review."
                            href="/providers"
                            ctaLabel="Browse all providers"
                            headingId="approved-providers-heading"
                        />
                        {providers.length > 0 ? (
                            <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
                                {providers.map((provider) => (
                                    <ProviderCard
                                        key={provider.id}
                                        provider={provider}
                                        listingsCount={provider.listingsCount}
                                    />
                                ))}
                            </div>
                        ) : (
                            <EmptyState
                                icon={Building2}
                                className="rounded-sharp border-chalk-border bg-chalk-card [&>p:first-of-type]:font-title [&>p:first-of-type]:text-title-md [&>p:first-of-type]:text-ink [&>p:last-of-type]:font-body [&>p:last-of-type]:text-body-md [&>p:last-of-type]:text-ink-muted"
                                title="No approved providers yet"
                                description="Approved provider profiles will appear here once they pass application review."
                                action={
                                    <Link
                                        href="/providers"
                                        className="inline-flex items-center gap-2 rounded-full border border-ink bg-chalk-card px-5 py-2.5 font-label text-label-lg text-ink transition-colors hover:bg-ink hover:text-chalk-card"
                                    >
                                        Browse all providers
                                        <ArrowRight
                                            aria-hidden="true"
                                            className="size-4"
                                        />
                                    </Link>
                                }
                            />
                        )}
                    </div>
                </section>

                {/* How it works */}
                <section
                    id="how-it-works"
                    aria-labelledby="how-it-works-heading"
                    className="bg-white py-16 md:py-24"
                >
                    <div className="mx-auto flex max-w-7xl flex-col gap-12 px-gutter-lg">
                        <div className="flex max-w-2xl flex-col gap-2">
                            <div className="flex items-center gap-2">
                                <span
                                    aria-hidden="true"
                                    className="size-3 bg-bauhaus-red"
                                />
                                <span className="font-mono text-mono-md text-ink-muted uppercase">
                                    Process architecture
                                </span>
                            </div>
                            <h2
                                id="how-it-works-heading"
                                className="font-headline text-headline-lg-mobile text-balance text-ink md:text-headline-lg"
                            >
                                How it works
                            </h2>
                            <p className="font-body text-body-md text-pretty text-ink-muted">
                                One account for discovery, communication and
                                progress — providers offer assistance, and the
                                relevant authority makes the visa decision.
                            </p>
                        </div>

                        <div className="grid grid-cols-1 border border-chalk-border bg-chalk-card md:grid-cols-3">
                            {steps.map((step, index) => (
                                <div
                                    key={step.title}
                                    className={cn(
                                        'flex flex-col gap-4 p-8',
                                        index < steps.length - 1 &&
                                            'border-b border-chalk-border md:border-r md:border-b-0',
                                    )}
                                >
                                    <span
                                        aria-hidden="true"
                                        className={cn(
                                            'flex size-12 items-center justify-center text-white',
                                            step.tileClass,
                                        )}
                                    >
                                        <step.icon className="size-6" />
                                    </span>
                                    <h3 className="font-title text-title-lg text-ink">
                                        {step.title}
                                    </h3>
                                    <p className="font-body text-body-md text-pretty text-ink-muted">
                                        {step.description}
                                    </p>
                                </div>
                            ))}
                        </div>
                    </div>
                </section>

                {/* Why Leappoint */}
                <section
                    id="why-leappoint"
                    aria-labelledby="why-leappoint-heading"
                    className="bg-white pb-16 md:pb-24"
                >
                    <div className="mx-auto max-w-7xl px-gutter-lg">
                        <div className="industrial-vignette border border-steel-border text-chalk">
                            <div
                                aria-hidden="true"
                                className="grid h-1.5 grid-cols-3"
                            >
                                <div className="bg-bauhaus-red" />
                                <div className="bg-bauhaus-ochre" />
                                <div className="bg-bauhaus-blue" />
                            </div>

                            <div className="grid grid-cols-1 items-center gap-10 p-8 md:p-12 lg:grid-cols-12">
                                <div className="flex flex-col gap-8 lg:col-span-7">
                                    <div className="flex flex-col gap-3">
                                        <span className="font-mono text-mono-md text-bauhaus-ochre uppercase">
                                            Why Leappoint
                                        </span>
                                        <h2
                                            id="why-leappoint-heading"
                                            className="font-headline text-headline-lg-mobile text-balance text-chalk md:text-headline-lg"
                                        >
                                            Built for transparency on both sides
                                            of the journey
                                        </h2>
                                    </div>

                                    <div className="grid grid-cols-1 gap-6 sm:grid-cols-3">
                                        {darkFeatures.map((feature) => (
                                            <div
                                                key={feature.title}
                                                className="flex flex-col gap-2"
                                            >
                                                <feature.icon
                                                    aria-hidden="true"
                                                    className={cn(
                                                        'size-6',
                                                        feature.iconClass,
                                                    )}
                                                />
                                                <h3 className="font-title text-title-md text-chalk">
                                                    {feature.title}
                                                </h3>
                                                <p className="font-body text-body-sm text-pretty text-steel-muted">
                                                    {feature.description}
                                                </p>
                                            </div>
                                        ))}
                                    </div>

                                    <div className="flex flex-wrap items-center gap-3 pt-2">
                                        <Link
                                            href="/services"
                                            className="inline-flex items-center justify-center gap-2 rounded-full bg-bauhaus-red px-6 py-3 font-label text-label-lg text-white transition-opacity hover:opacity-90"
                                        >
                                            Browse services
                                        </Link>
                                        <Link
                                            href="/provider/register"
                                            className="inline-flex items-center justify-center gap-2 rounded-full border border-steel-border bg-steel-surface px-6 py-3 font-label text-label-lg text-chalk transition-colors hover:border-chalk"
                                        >
                                            I offer these services
                                        </Link>
                                    </div>
                                </div>

                                <div className="lg:col-span-5">
                                    <div
                                        aria-hidden="true"
                                        className="photo-vignette h-72 overflow-hidden border border-steel-border bg-steel-dark p-2"
                                    >
                                        <HeroBlueprint dark />
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>
                </section>
            </div>
        </>
    );
}
