import { Link, router, usePage } from '@inertiajs/react';
import { LogOut, Menu, PlaneTakeoff } from 'lucide-react';
import type { ReactNode } from 'react';
import { useState } from 'react';
import { Pagination } from '@/components/marketplace/pagination';
import {
    Sheet,
    SheetContent,
    SheetTitle,
    SheetTrigger,
} from '@/components/ui/sheet';
import { cn } from '@/lib/utils';
import { logout } from '@/routes';
import type { Auth } from '@/types';

function initials(name: string): string {
    return name
        .split(' ')
        .map((part) => part[0])
        .slice(0, 2)
        .join('')
        .toUpperCase();
}

const navItems = [
    { label: 'Services', href: '/services' },
    { label: 'Providers', href: '/providers' },
    { label: 'Flights', href: '/flights' },
    { label: 'Hotels', href: '/stays' },
];

export function BrandLogo() {
    return (
        <span className="flex items-center gap-3">
            <span className="flex size-9 shrink-0 items-center justify-center rounded-sharp bg-bauhaus-blue text-white">
                <PlaneTakeoff aria-hidden="true" className="size-5" />
            </span>
            <span className="flex flex-col leading-tight">
                <span className="font-title text-title-md text-chalk">
                    Leappoint
                </span>
                <span className="hidden font-body text-body-sm text-steel-muted sm:inline">
                    Travel Services Marketplace
                </span>
            </span>
        </span>
    );
}

/** Public marketing/discovery shell: obsidian Industrial Bauhaus header + footer. */
export default function PublicLayout({ children }: { children: ReactNode }) {
    const { url } = usePage();
    const path = url.split('?')[0];
    const pagination = usePage().props.pagination as
        | import('@/components/marketplace/pagination').PaginationMeta
        | undefined;
    const { auth, workspaceUrl } = usePage().props as {
        auth?: Auth;
        workspaceUrl?: string | null;
    };
    const user = auth?.user ?? null;
    const workspaceLabel = workspaceUrl?.startsWith('/admin')
        ? 'Admin workspace'
        : workspaceUrl?.startsWith('/provider')
          ? 'Provider workspace'
          : 'My workspace';
    const [menuOpen, setMenuOpen] = useState(false);

    const isActive = (href: string) =>
        path === href || path.startsWith(`${href}/`);

    const linkClasses = (href: string) =>
        cn(
            'font-label text-label-lg transition-colors',
            isActive(href) ? 'text-chalk' : 'text-steel-muted hover:text-chalk',
        );

    return (
        <div className="flex min-h-screen flex-col">
            <a
                href="#main-content"
                className="template-palette sr-only focus:not-sr-only focus:absolute focus:z-50 focus:m-2 focus:rounded-full focus:bg-bauhaus-blue focus:px-4 focus:py-2 focus:font-label focus:text-white"
            >
                Skip to content
            </a>

            <header className="template-palette sticky top-0 z-40 border-b border-steel-border bg-obsidian text-chalk">
                <div className="mx-auto flex max-w-7xl items-center justify-between gap-6 px-gutter-md py-2.5 sm:px-gutter-lg">
                    <Link href="/" aria-label="Leappoint home">
                        <BrandLogo />
                    </Link>
                    <nav
                        aria-label="Primary navigation"
                        className="hidden items-center gap-8 md:flex"
                    >
                        {navItems.map((item) => (
                            <Link
                                key={item.href}
                                href={item.href}
                                className={linkClasses(item.href)}
                                aria-current={
                                    isActive(item.href) ? 'page' : undefined
                                }
                            >
                                {item.label}
                            </Link>
                        ))}
                    </nav>
                    <div className="flex shrink-0 items-center gap-3">
                        {user && workspaceUrl ? (
                            <>
                                <span className="hidden items-center gap-2 xl:flex">
                                    <span
                                        aria-hidden="true"
                                        className="flex size-8 shrink-0 items-center justify-center rounded-full bg-bauhaus-blue font-mono text-mono-md text-white"
                                    >
                                        {initials(user.name)}
                                    </span>
                                    <span className="max-w-36 truncate font-label text-label-lg text-chalk">
                                        {user.name}
                                    </span>
                                </span>
                                <Link
                                    href={workspaceUrl}
                                    className="hidden items-center justify-center rounded-full bg-bauhaus-blue px-4 py-2.5 font-label text-label-lg text-white transition-opacity hover:opacity-90 sm:inline-flex sm:px-5"
                                >
                                    {workspaceLabel}
                                </Link>
                                <Link
                                    href={logout()}
                                    as="button"
                                    onClick={() => router.flushAll()}
                                    className="hidden items-center px-4 py-2 font-label text-label-lg text-chalk transition-colors hover:text-steel-muted sm:inline-flex"
                                >
                                    Log out
                                </Link>
                            </>
                        ) : (
                            <>
                                <Link
                                    href="/customer/login"
                                    className="hidden items-center px-4 py-2 font-label text-label-lg text-chalk transition-colors hover:text-steel-muted sm:inline-flex"
                                >
                                    Sign in
                                </Link>
                                <Link
                                    href="/customer/register"
                                    className="hidden items-center justify-center rounded-full bg-bauhaus-blue px-4 py-2.5 font-label text-label-lg text-white transition-opacity hover:opacity-90 sm:inline-flex sm:px-5"
                                >
                                    Get started
                                </Link>
                            </>
                        )}
                        <Sheet open={menuOpen} onOpenChange={setMenuOpen}>
                            <SheetTrigger asChild>
                                <button
                                    type="button"
                                    className="inline-flex size-9 items-center justify-center rounded-sharp text-chalk md:hidden"
                                    aria-label="Open menu"
                                >
                                    <Menu
                                        aria-hidden="true"
                                        className="size-5"
                                    />
                                </button>
                            </SheetTrigger>
                            <SheetContent
                                side="right"
                                className="template-palette w-72 border-steel-border bg-obsidian text-chalk"
                            >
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
                                            className={cn(
                                                'rounded-sharp px-3 py-2 font-label text-label-lg',
                                                isActive(item.href)
                                                    ? 'bg-steel-surface text-chalk'
                                                    : 'text-steel-muted hover:text-chalk',
                                            )}
                                        >
                                            {item.label}
                                        </Link>
                                    ))}
                                    <div className="mt-4 flex flex-col gap-2 border-t border-steel-border pt-4">
                                        {user && workspaceUrl ? (
                                            <>
                                                <div className="flex items-center gap-3 px-3 py-1.5">
                                                    <span
                                                        aria-hidden="true"
                                                        className="flex size-9 shrink-0 items-center justify-center rounded-full bg-bauhaus-blue font-mono text-mono-md text-white"
                                                    >
                                                        {initials(user.name)}
                                                    </span>
                                                    <span className="min-w-0 leading-tight">
                                                        <span className="block truncate font-label text-label-lg text-chalk">
                                                            {user.name}
                                                        </span>
                                                        <span className="block truncate font-body text-body-sm text-steel-muted">
                                                            {user.email}
                                                        </span>
                                                    </span>
                                                </div>
                                                <Link
                                                    href={workspaceUrl}
                                                    onClick={() =>
                                                        setMenuOpen(false)
                                                    }
                                                    className="inline-flex items-center justify-center rounded-full bg-bauhaus-blue px-4 py-2.5 font-label text-label-lg text-white"
                                                >
                                                    {workspaceLabel}
                                                </Link>
                                                <Link
                                                    href={logout()}
                                                    as="button"
                                                    onClick={() =>
                                                        router.flushAll()
                                                    }
                                                    className="inline-flex items-center justify-center gap-2 rounded-full border border-steel-border px-4 py-2.5 font-label text-label-lg text-chalk"
                                                >
                                                    <LogOut
                                                        aria-hidden="true"
                                                        className="size-4"
                                                    />
                                                    Log out
                                                </Link>
                                            </>
                                        ) : (
                                            <>
                                                <Link
                                                    href="/customer/login"
                                                    onClick={() =>
                                                        setMenuOpen(false)
                                                    }
                                                    className="inline-flex items-center justify-center rounded-full border border-steel-border px-4 py-2.5 font-label text-label-lg text-chalk"
                                                >
                                                    Sign in
                                                </Link>
                                                <Link
                                                    href="/customer/register"
                                                    onClick={() =>
                                                        setMenuOpen(false)
                                                    }
                                                    className="inline-flex items-center justify-center rounded-full bg-bauhaus-blue px-4 py-2.5 font-label text-label-lg text-white"
                                                >
                                                    Get started
                                                </Link>
                                            </>
                                        )}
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
                    <div className="mx-auto w-full max-w-7xl px-gutter-md pb-8 sm:px-gutter-lg">
                        <Pagination meta={pagination} />
                    </div>
                ) : null}
            </main>

            <footer className="template-palette border-t border-steel-border bg-obsidian py-6 text-chalk">
                <div className="mx-auto grid max-w-7xl gap-6 px-gutter-md sm:px-gutter-lg md:grid-cols-12">
                    <div className="flex flex-col gap-3 md:col-span-5">
                        <BrandLogo />
                        <p className="max-w-sm font-body text-body-sm text-pretty text-steel-muted">
                            Find independent travel and visa-service providers,
                            book consultations, and track your case in one
                            place.
                        </p>
                    </div>
                    <nav
                        aria-label="Explore"
                        className="flex flex-col gap-3 md:col-span-3"
                    >
                        <p className="font-mono text-mono-md text-chalk uppercase">
                            Explore
                        </p>
                        <ul className="flex flex-col gap-2 font-body text-body-sm text-steel-muted">
                            {navItems.map((item) => (
                                <li key={item.href}>
                                    <Link
                                        href={item.href}
                                        className="transition-colors hover:text-chalk"
                                    >
                                        {item.label}
                                    </Link>
                                </li>
                            ))}
                        </ul>
                    </nav>
                    <div className="flex flex-col gap-3 md:col-span-4">
                        <p className="font-mono text-mono-md text-chalk uppercase">
                            Good to know
                        </p>
                        <p className="font-body text-body-sm text-pretty text-steel-muted">
                            Providers offer assistance — the relevant authority
                            makes the visa decision. We never guarantee
                            outcomes.
                        </p>
                    </div>
                </div>
            </footer>
        </div>
    );
}
