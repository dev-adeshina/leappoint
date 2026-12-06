import { Link, usePage } from '@inertiajs/react';
import { Compass, Menu } from 'lucide-react';
import type { ReactNode } from 'react';
import { useState } from 'react';
import { AirplaneWatermark } from '@/components/marketplace/airplane-watermark';
import { Pagination } from '@/components/marketplace/pagination';
import { PrototypeBanner } from '@/components/marketplace/prototype-banner';
import { Button } from '@/components/ui/button';
import {
    Sheet,
    SheetContent,
    SheetTitle,
    SheetTrigger,
} from '@/components/ui/sheet';
import { cn } from '@/lib/utils';

const navItems = [
    { label: 'Services', href: '/services' },
    { label: 'Providers', href: '/providers' },
    { label: 'Flights', href: '/flights' },
    { label: 'Hotels', href: '/flights#hotels' },
];

export function BrandLogo({ dark = false }: { dark?: boolean }) {
    return (
        <span className="flex items-center gap-2.5">
            <span className="flex size-9 items-center justify-center rounded-lg bg-bauhaus-blue text-white shadow-[3px_3px_0_0_var(--ink)]">
                <Compass aria-hidden="true" className="size-5" />
            </span>
            <span className="leading-tight">
                <span
                    className={cn(
                        'block font-semibold',
                        dark ? 'text-white' : 'text-foreground',
                    )}
                >
                    Leappoint
                </span>
                <span
                    className={cn(
                        'block text-xs',
                        dark ? 'text-slate-300' : 'text-muted-foreground',
                    )}
                >
                    Travel Services Marketplace
                </span>
            </span>
        </span>
    );
}

/** Public marketing/discovery shell: top header + footer (spec §6.1). */
export default function PublicLayout({ children }: { children: ReactNode }) {
    const { url } = usePage();
    const path = url.split('?')[0];
    const pagination = usePage().props.pagination as
        | import('@/components/marketplace/pagination').PaginationMeta
        | undefined;
    const [menuOpen, setMenuOpen] = useState(false);

    const linkClasses = (href: string) =>
        cn(
            'rounded-md px-3 py-2 text-sm font-medium transition-colors',
            path === href ||
                (href !== '/' && path.startsWith(href.split('#')[0] + '/'))
                ? 'bg-[#1C1B17] text-white'
                : 'text-muted-foreground hover:text-foreground',
        );

    return (
        <div className="flex min-h-screen flex-col">
            <a
                href="#main-content"
                className="sr-only focus:not-sr-only focus:absolute focus:z-50 focus:m-2 focus:rounded-lg focus:bg-[#1C1B17] focus:px-4 focus:py-2 focus:text-white"
            >
                Skip to content
            </a>
            <PrototypeBanner />

            <header className="sticky top-0 z-40 border-b bg-background/90 backdrop-blur">
                <div className="mx-auto flex h-16 max-w-[1280px] items-center gap-4 px-4 sm:px-6">
                    <Link href="/" aria-label="Leappoint home">
                        <BrandLogo />
                    </Link>
                    <nav
                        aria-label="Primary"
                        className="ms-4 hidden items-center gap-1 md:flex"
                    >
                        {navItems.map((item) => (
                            <Link
                                key={item.href}
                                href={item.href}
                                className={linkClasses(item.href)}
                                aria-current={
                                    path === item.href.split('#')[0]
                                        ? 'page'
                                        : undefined
                                }
                            >
                                {item.label}
                            </Link>
                        ))}
                    </nav>
                    <div className="ms-auto flex items-center gap-2">
                        <Button
                            variant="ghost"
                            size="sm"
                            className="hidden sm:inline-flex"
                            asChild
                        >
                            <Link href="/customer/login">Sign in</Link>
                        </Button>
                        <Button
                            size="sm"
                            className="hidden sm:inline-flex"
                            asChild
                        >
                            <Link href="/customer/register">Get started</Link>
                        </Button>
                        <Sheet open={menuOpen} onOpenChange={setMenuOpen}>
                            <SheetTrigger asChild>
                                <Button
                                    variant="ghost"
                                    size="icon"
                                    className="md:hidden"
                                    aria-label="Open menu"
                                >
                                    <Menu aria-hidden="true" />
                                </Button>
                            </SheetTrigger>
                            <SheetContent side="right" className="w-72">
                                <SheetTitle className="sr-only">
                                    Menu
                                </SheetTitle>
                                <nav
                                    aria-label="Mobile"
                                    className="flex flex-col gap-1 p-2"
                                >
                                    {navItems.map((item) => (
                                        <Link
                                            key={item.href}
                                            href={item.href}
                                            onClick={() => setMenuOpen(false)}
                                            className={linkClasses(item.href)}
                                        >
                                            {item.label}
                                        </Link>
                                    ))}
                                    <div className="mt-4 flex flex-col gap-2 border-t pt-4">
                                        <Button variant="outline" asChild>
                                            <Link href="/customer/login">
                                                Sign in
                                            </Link>
                                        </Button>
                                        <Button asChild>
                                            <Link href="/customer/register">
                                                Get started
                                            </Link>
                                        </Button>
                                    </div>
                                </nav>
                            </SheetContent>
                        </Sheet>
                    </div>
                </div>
            </header>

            <main id="main-content" className="flex-1">
                {children}
                {pagination ? (
                    <div className="mx-auto w-full max-w-[1280px] px-4 pb-10 sm:px-6">
                        <Pagination meta={pagination} />
                    </div>
                ) : null}
            </main>

            <footer className="relative overflow-hidden bg-[#1C1B17] text-stone-200">
                <span
                    aria-hidden="true"
                    className="absolute inset-x-0 top-0 flex h-1.5"
                >
                    <span className="flex-1 bg-bauhaus-red" />
                    <span className="flex-1 bg-bauhaus-yellow" />
                    <span className="flex-1 bg-bauhaus-blue" />
                </span>
                <AirplaneWatermark className="pointer-events-none absolute top-10 right-8 size-52 rotate-45 text-white opacity-[0.06]" />
                <span
                    aria-hidden="true"
                    className="pointer-events-none absolute -right-4 -bottom-14 text-[10rem] leading-none font-bold tracking-tight text-white/5 italic select-none sm:text-[13rem]"
                >
                    Leappoint
                </span>
                <div className="relative mx-auto grid max-w-[1280px] gap-8 px-4 py-10 sm:px-6 md:grid-cols-3">
                    <div>
                        <BrandLogo dark />
                        <p className="mt-3 max-w-xs text-sm text-slate-300">
                            Find independent travel and visa-service providers,
                            book consultations, and track your case in one
                            place.
                        </p>
                    </div>
                    <nav
                        aria-label="Explore"
                        className="flex flex-col gap-2 text-sm"
                    >
                        <p className="font-semibold text-white">Explore</p>
                        {navItems.map((item) => (
                            <Link
                                key={item.href}
                                href={item.href}
                                className="text-slate-300 transition-colors hover:text-white"
                            >
                                {item.label}
                            </Link>
                        ))}
                    </nav>
                    <div className="text-sm">
                        <p className="font-semibold text-white">Good to know</p>
                        <p className="mt-2 text-slate-300">
                            Providers offer assistance — the relevant authority
                            makes the visa decision. We never guarantee
                            outcomes.
                        </p>
                    </div>
                </div>
                <div className="border-t border-slate-800">
                    <p className="mx-auto max-w-[1280px] px-4 py-4 text-xs text-muted-foreground sm:px-6">
                        Prototype interface with dummy data — not a live
                        service.
                    </p>
                </div>
            </footer>
        </div>
    );
}
