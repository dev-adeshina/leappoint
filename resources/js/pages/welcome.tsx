import { Head, Link, router } from '@inertiajs/react';
import {
    ArrowRight,
    CalendarCheck2,
    Compass,
    EyeOff,
    ListChecks,
    MessagesSquare,
    Plane,
    Search,
    ShieldCheck,
} from 'lucide-react';
import { useState } from 'react';
import type { FormEvent } from 'react';
import { AirplaneWatermark } from '@/components/marketplace/airplane-watermark';
import { FibonacciSpiral } from '@/components/marketplace/fibonacci-spiral';
import { PageHeader } from '@/components/marketplace/page-header';
import { ProviderCard } from '@/components/marketplace/provider-card';
import { ServiceCard } from '@/components/marketplace/service-card';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { cn } from '@/lib/utils';
import type {
    Provider,
    ServiceCategory,
    ServiceListing,
} from '@/types/marketplace';

const steps = [
    {
        num: '01',
        icon: Search,
        tileClass: 'bg-bauhaus-blue',
        title: 'Find a provider',
        description:
            'Browse services by category and destination, and compare what is included and how pricing works before you commit.',
    },
    {
        num: '02',
        icon: MessagesSquare,
        tileClass: 'bg-bauhaus-red',
        title: 'Inquire and book',
        description:
            'Send an inquiry, request a quote, or book a free or paid consultation with the provider.',
    },
    {
        num: '03',
        icon: Compass,
        tileClass: 'bg-mid-teal',
        title: 'Track your case',
        description:
            'Follow progress step by step, see what is being asked of you, and message your provider in the same place.',
    },
];

const heroPills = [
    {
        icon: ShieldCheck,
        tileClass: 'bg-bauhaus-red',
        title: 'Approved providers only',
        description: 'Profiles are published after an application review.',
    },
    {
        icon: ListChecks,
        tileClass: 'bg-bauhaus-blue',
        title: 'Track every milestone',
        description: 'See completed, current and upcoming steps.',
    },
    {
        icon: CalendarCheck2,
        tileClass: 'bg-mid-teal',
        title: 'Free or paid consultations',
        description: 'Book a time that suits you, in your timezone.',
    },
];

const darkFeatures = [
    {
        icon: EyeOff,
        iconClass: 'text-bauhaus-red',
        title: 'Privacy by design',
        description:
            'Provider-internal notes are separated from customer-visible updates and filtered server-side, so they can never leak into your view.',
    },
    {
        icon: ShieldCheck,
        iconClass: 'text-bauhaus-yellow',
        title: 'Accurate verification',
        description:
            'We describe exactly which checks a provider passed — never an implied official endorsement, and never a guaranteed visa outcome.',
    },
    {
        icon: ListChecks,
        iconClass: 'text-bauhaus-blue',
        title: 'Clear next steps',
        description:
            'When something is waiting on you, it says so plainly — with what to send, and the provider on the other end of the same conversation.',
    },
];

type SearchMode = 'services' | 'flights';

const searchButtonClasses =
    'h-11 shrink-0 rounded-lg bg-bauhaus-red px-6 text-white shadow-[3px_3px_0_0_var(--ink)] hover:bg-[#BC2E1F]';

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

    const modeButtonClasses = (active: boolean) =>
        cn(
            'inline-flex items-center gap-1.5 rounded-md px-3.5 py-1.5 text-sm font-medium transition-colors',
            active
                ? 'bg-[#1C1B17] text-white shadow-sm'
                : 'text-muted-foreground hover:text-foreground',
        );

    return (
        <>
            <Head title="Find travel and visa help" />
            <div className="mx-auto flex max-w-[1400px] flex-col gap-[34px] px-3 py-4 sm:px-6 sm:py-6 lg:gap-[55px]">
                {/*
                 * Hero — Bauhaus × mid-century panel on a warm grey ground.
                 * Golden-ratio column split (1.618 : 1), Fibonacci spiral
                 * artboard, flat primaries, hard offset shadow, airplane
                 * watermark. No invented stats or ratings (spec §7.1).
                 */}
                <section
                    aria-labelledby="hero-heading"
                    className="light-panel relative overflow-hidden rounded-[1.5rem] border-2 border-[#1C1B17] bg-[#FBFAF6] px-5 py-8 shadow-[10px_10px_0_0_var(--bauhaus-yellow)] sm:px-10 lg:px-14 lg:py-14"
                >
                    <AirplaneWatermark className="pointer-events-none absolute -top-10 right-[16%] hidden size-80 rotate-45 text-[#1C1B17] opacity-[0.055] lg:block" />
                    <FibonacciSpiral className="pointer-events-none absolute -right-6 -bottom-8 hidden w-[460px] text-[#1C1B17] opacity-[0.09] lg:block" />

                    <div className="relative grid items-start gap-[34px] lg:grid-cols-[1.618fr_1fr]">
                        <div className="flex min-w-0 flex-col items-start gap-5">
                            <p className="flex items-center gap-2.5 text-xs font-bold tracking-[0.22em] text-[#1C1B17] uppercase">
                                <span
                                    aria-hidden="true"
                                    className="size-3 rounded-[2px] bg-bauhaus-red"
                                />
                                Travel Services Marketplace
                            </p>
                            <h1
                                id="hero-heading"
                                className="max-w-xl text-4xl leading-[1.05] font-semibold tracking-tight text-balance text-[#1C1B17] sm:text-5xl lg:text-6xl"
                            >
                                Expert help for every{' '}
                                <span className="underline decoration-bauhaus-yellow decoration-[7px] underline-offset-8">
                                    journey
                                </span>{' '}
                                ahead
                            </h1>
                            <p className="max-w-lg text-base text-pretty text-muted-foreground sm:text-lg">
                                Find independent travel and visa-service
                                providers, book a consultation, and track your
                                case step by step — or search flights and book
                                directly, without an agent.
                            </p>

                            <form
                                onSubmit={handleSearch}
                                role="search"
                                className="w-full max-w-xl rounded-xl border-2 border-[#1C1B17]/70 bg-white p-4 shadow-[5px_5px_0_0_var(--ink)]"
                            >
                                <div className="flex flex-wrap items-center justify-between gap-3">
                                    <div
                                        role="group"
                                        aria-label="Search type"
                                        className="inline-flex rounded-lg bg-muted p-1"
                                    >
                                        <button
                                            type="button"
                                            aria-pressed={mode === 'services'}
                                            onClick={() => setMode('services')}
                                            className={modeButtonClasses(
                                                mode === 'services',
                                            )}
                                        >
                                            <Search
                                                aria-hidden="true"
                                                className="size-4"
                                            />
                                            Services
                                        </button>
                                        <button
                                            type="button"
                                            aria-pressed={mode === 'flights'}
                                            onClick={() => setMode('flights')}
                                            className={modeButtonClasses(
                                                mode === 'flights',
                                            )}
                                        >
                                            <Plane
                                                aria-hidden="true"
                                                className="size-4"
                                            />
                                            Flights
                                        </button>
                                    </div>
                                    <span className="hidden text-xs text-muted-foreground sm:block">
                                        {mode === 'services'
                                            ? 'From approved providers'
                                            : 'Direct or via your provider'}
                                    </span>
                                </div>

                                {mode === 'services' ? (
                                    <div className="mt-4 flex flex-col gap-3 sm:flex-row">
                                        <div className="min-w-0 flex-1">
                                            <Label
                                                htmlFor="hero-service-search"
                                                className="sr-only"
                                            >
                                                Search services or destinations
                                            </Label>
                                            <Input
                                                id="hero-service-search"
                                                value={query}
                                                onChange={(event) =>
                                                    setQuery(event.target.value)
                                                }
                                                placeholder="Search services or destinations — try “student visa”"
                                                className="h-11 rounded-lg bg-[#FBFAF6]"
                                            />
                                        </div>
                                        <Button
                                            type="submit"
                                            className={searchButtonClasses}
                                        >
                                            <Search aria-hidden="true" />
                                            Search services
                                        </Button>
                                    </div>
                                ) : (
                                    <div className="mt-4 grid gap-3 sm:grid-cols-2">
                                        <div className="flex flex-col gap-1.5">
                                            <Label htmlFor="hero-flight-from">
                                                From
                                            </Label>
                                            <Input
                                                id="hero-flight-from"
                                                placeholder="e.g. London (LHR)"
                                                className="h-11 rounded-lg bg-[#FBFAF6]"
                                            />
                                        </div>
                                        <div className="flex flex-col gap-1.5">
                                            <Label htmlFor="hero-flight-to">
                                                To
                                            </Label>
                                            <Input
                                                id="hero-flight-to"
                                                placeholder="e.g. New York (JFK)"
                                                className="h-11 rounded-lg bg-[#FBFAF6]"
                                            />
                                        </div>
                                        <div className="flex flex-col gap-1.5">
                                            <Label htmlFor="hero-flight-date">
                                                Departure
                                            </Label>
                                            <Input
                                                id="hero-flight-date"
                                                type="date"
                                                className="h-11 rounded-lg bg-[#FBFAF6]"
                                            />
                                        </div>
                                        <Button
                                            type="submit"
                                            className={cn(
                                                searchButtonClasses,
                                                'self-end',
                                            )}
                                        >
                                            <Search aria-hidden="true" />
                                            Search flights
                                        </Button>
                                    </div>
                                )}

                                {mode === 'services' ? (
                                    <div className="mt-4 flex flex-wrap items-center gap-1.5">
                                        <span className="mr-1 text-xs font-medium text-muted-foreground">
                                            Popular:
                                        </span>
                                        {categories.map((category) => (
                                            <Link
                                                key={category.id}
                                                href={`/services?category=${encodeURIComponent(category.name)}`}
                                                className="rounded-full border border-[#1C1B17]/25 px-2.5 py-1 text-xs font-medium transition-colors hover:border-[#1C1B17] hover:bg-bauhaus-yellow/25"
                                            >
                                                {category.name}
                                            </Link>
                                        ))}
                                    </div>
                                ) : null}
                            </form>
                        </div>

                        <div className="flex min-w-0 flex-col gap-[13px]">
                            {/* Golden-rectangle artboard: spiral + flat shapes + plane */}
                            <div
                                aria-hidden="true"
                                className="relative aspect-[1.618/1] overflow-hidden rounded-xl border-2 border-[#1C1B17] bg-white"
                            >
                                <FibonacciSpiral className="absolute inset-0 h-full w-full text-[#1C1B17]/30" />
                                <span className="absolute top-5 left-6 size-12 rounded-full bg-bauhaus-red/90" />
                                <span className="absolute -right-6 -bottom-10 size-32 rounded-t-full bg-bauhaus-yellow/90" />
                                <span className="absolute bottom-0 left-0 size-20 rounded-tr-[5rem] bg-bauhaus-blue/90" />
                                <span className="absolute top-6 right-16 size-4 rounded-full bg-mid-teal" />
                                <AirplaneWatermark className="absolute top-1/2 left-1/2 size-28 -translate-x-1/2 -translate-y-1/2 rotate-45 text-[#1C1B17]/45" />
                            </div>

                            <ul className="flex flex-col gap-[13px]">
                                {heroPills.map((pill) => (
                                    <li
                                        key={pill.title}
                                        className="flex items-center gap-3 rounded-xl border border-[#1C1B17]/15 bg-white px-4 py-3"
                                    >
                                        <span
                                            className={cn(
                                                'flex size-9 shrink-0 items-center justify-center rounded-lg text-white shadow-[3px_3px_0_0_var(--ink)]',
                                                pill.tileClass,
                                            )}
                                        >
                                            <pill.icon
                                                aria-hidden="true"
                                                className="size-4.5"
                                            />
                                        </span>
                                        <span>
                                            <span className="block text-sm font-semibold text-[#1C1B17]">
                                                {pill.title}
                                            </span>
                                            <span className="block text-xs text-muted-foreground">
                                                {pill.description}
                                            </span>
                                        </span>
                                    </li>
                                ))}
                            </ul>
                        </div>
                    </div>
                </section>

                {/* Featured services */}
                <section aria-labelledby="featured-services">
                    <PageHeader
                        title="Featured services"
                        description="Published listings from approved providers. Scope, pricing method and terms are shown before you inquire."
                        actions={
                            <Button variant="outline" asChild>
                                <Link href="/services">
                                    Browse all services
                                    <ArrowRight aria-hidden="true" />
                                </Link>
                            </Button>
                        }
                    />
                    <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                        {featuredServices.map((service) => (
                            <ServiceCard key={service.id} service={service} />
                        ))}
                    </div>
                </section>

                {/* Approved providers preview */}
                <section aria-labelledby="approved-providers">
                    <PageHeader
                        title="Approved providers"
                        description="Independent consultants, travel agents and tourism agencies whose profiles passed application review."
                        actions={
                            <Button variant="outline" asChild>
                                <Link href="/providers">
                                    Browse all providers
                                    <ArrowRight aria-hidden="true" />
                                </Link>
                            </Button>
                        }
                    />
                    <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                        {providers.map((provider) => (
                            <ProviderCard
                                key={provider.id}
                                provider={provider}
                                listingsCount={provider.listingsCount}
                            />
                        ))}
                    </div>
                </section>

                {/* How it works */}
                <section aria-labelledby="how-it-works">
                    <PageHeader
                        title="How it works"
                        description="One account for discovery, communication and progress — providers offer assistance, and the relevant authority makes the visa decision."
                    />
                    <div className="mt-6 grid gap-4 md:grid-cols-3">
                        {steps.map((step) => (
                            <Card
                                key={step.title}
                                className="relative overflow-hidden py-0 transition-shadow hover:shadow-md"
                            >
                                <span
                                    aria-hidden="true"
                                    className="text-4xl font-bold text-[#1C1B17]/10"
                                >
                                    <span className="absolute top-3 right-4">
                                        {step.num}
                                    </span>
                                </span>
                                <CardHeader className="relative px-5 pt-5 pb-2">
                                    <span
                                        className={cn(
                                            'flex size-11 items-center justify-center rounded-lg text-white shadow-[3px_3px_0_0_var(--ink)]',
                                            step.tileClass,
                                        )}
                                    >
                                        <step.icon
                                            aria-hidden="true"
                                            className="size-5.5"
                                        />
                                    </span>
                                    <CardTitle className="pt-2">
                                        {step.title}
                                    </CardTitle>
                                </CardHeader>
                                <CardContent className="relative px-5 pb-5">
                                    <p className="text-sm text-pretty text-muted-foreground">
                                        {step.description}
                                    </p>
                                </CardContent>
                            </Card>
                        ))}
                    </div>
                </section>

                {/* Bauhaus ink section with tri-color strip + watermarks */}
                <section
                    aria-labelledby="why-leappoint"
                    className="relative overflow-hidden rounded-[1.5rem] border-2 border-[#1C1B17] bg-[#1C1B17] px-5 py-10 text-white shadow-[10px_10px_0_0_var(--bauhaus-blue)] sm:px-10 lg:px-14 lg:py-14"
                >
                    <span
                        aria-hidden="true"
                        className="absolute inset-x-0 top-0 flex h-2"
                    >
                        <span className="flex-1 bg-bauhaus-red" />
                        <span className="flex-1 bg-bauhaus-yellow" />
                        <span className="flex-1 bg-bauhaus-blue" />
                    </span>
                    <AirplaneWatermark className="pointer-events-none absolute -right-10 -bottom-16 size-80 rotate-45 text-white opacity-[0.07]" />
                    <FibonacciSpiral className="pointer-events-none absolute -bottom-10 -left-10 hidden w-[380px] text-white opacity-[0.12] lg:block" />

                    <div className="relative">
                        <p className="text-xs font-bold tracking-[0.22em] text-bauhaus-yellow uppercase">
                            Why Leappoint
                        </p>
                        <h2
                            id="why-leappoint"
                            className="mt-2 max-w-2xl text-3xl font-semibold tracking-tight text-balance"
                        >
                            Built for transparency on both sides of the journey
                        </h2>
                        <div className="mt-8 grid gap-px overflow-hidden rounded-xl bg-white/15 md:grid-cols-3">
                            {darkFeatures.map((feature) => (
                                <div
                                    key={feature.title}
                                    className="bg-[#1C1B17] p-5 sm:p-6"
                                >
                                    <feature.icon
                                        aria-hidden="true"
                                        className={cn(
                                            'size-6',
                                            feature.iconClass,
                                        )}
                                    />
                                    <h3 className="mt-3 font-semibold">
                                        {feature.title}
                                    </h3>
                                    <p className="mt-1.5 text-sm text-pretty text-stone-300">
                                        {feature.description}
                                    </p>
                                </div>
                            ))}
                        </div>
                        <div className="mt-8 flex flex-wrap gap-3">
                            <Button
                                className="bg-bauhaus-yellow text-[#1C1B17] shadow-[3px_3px_0_0_rgba(255,255,255,0.35)] hover:bg-[#D98F00]"
                                asChild
                            >
                                <Link href="/services">Browse services</Link>
                            </Button>
                            <Button
                                variant="outline"
                                className="border-white/40 bg-transparent text-white hover:bg-white/10 hover:text-white"
                                asChild
                            >
                                <Link href="/provider/register">
                                    I offer these services
                                </Link>
                            </Button>
                        </div>
                    </div>
                </section>
            </div>
        </>
    );
}
