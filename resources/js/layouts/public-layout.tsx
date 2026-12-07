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

export function BrandLogo({ light = false }: { light?: boolean }) {
    return (
        <span className="flex items-center gap-3">
            <span
                className={cn(
                    'flex size-9 shrink-0 items-center justify-center',
                    light
                        ? 'rounded-[10px] bg-foreground text-background'
                        : 'rounded-sharp bg-bauhaus-blue text-white',
                )}
            >
                <PlaneTakeoff aria-hidden="true" className="size-5" />
            </span>
            <span className="flex flex-col leading-tight">
                <span
                    className={
                        light
                            ? 'font-display text-[17px] font-semibold tracking-[-0.01em] text-foreground'
                            : 'font-title text-title-md text-chalk'
                    }
                >
                    Leappoint
                </span>
                <span
                    className={
                        light
                            ? 'hidden font-body text-xs font-light text-muted-foreground sm:inline'
                            : 'hidden font-body text-body-sm text-steel-muted sm:inline'
                    }
                >
                    Travel Services Marketplace
                </span>
            </span>
        </span>
    );
}

/**
 * Public shell. Discovery pages (services, providers, hotels,
 * flights and their sub-pages under `public/`) use the light
 * workspace design language — oklch(98.5% 0 0) canvas, white
 * header/footer, soft cards — via the shared `workspace-shell`
 * tokens. The landing page keeps the obsidian Bauhaus header/footer.
 */
export default function PublicLayout({ children }: { children: ReactNode }) {
    const { url, component } = usePage();
    const path = url.split('?')[0];
    const isDiscoveryPage =
        typeof component === 'string' && component.startsWith('public/');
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
        isDiscoveryPage
            ? cn(
                  'rounded-full px-3.5 py-1.5 font-display text-sm font-medium transition-colors',
                  isActive(href)
                      ? 'bg-foreground text-background'
                      : 'text-muted-foreground hover:text-foreground',
              )
            : cn(
                  'font-label text-label-lg transition-colors',
                  isActive(href)
                      ? 'text-chalk'
                      : 'text-steel-muted hover:text-chalk',
              );

    return (
        <div
            className={cn(
                'flex min-h-screen flex-col',
                isDiscoveryPage &&
                    'workspace-shell public-shell compact-controls bg-[oklch(98.5%_0_0)] dark:bg-[#101114]',
            )}
        >
            <a
                href="#main-content"
                className={
                    isDiscoveryPage
                        ? 'sr-only focus:not-sr-only focus:absolute focus:z-50 focus:m-2 focus:rounded-lg focus:bg-foreground focus:px-4 focus:py-2 focus:text-background'
                        : 'template-palette sr-only focus:not-sr-only focus:absolute focus:z-50 focus:m-2 focus:rounded-full focus:bg-bauhaus-blue focus:px-4 focus:py-2 focus:font-label focus:text-white'
                }
            >
                Skip to content
            </a>

            <header
                className={
                    isDiscoveryPage
                        ? 'sticky top-0 z-40 border-b border-border bg-white/95 text-foreground backdrop-blur dark:bg-[#17181d]/95'
                        : 'template-palette sticky top-0 z-40 border-b border-steel-border bg-obsidian text-chalk'
                }
            >
                <div className="mx-auto flex max-w-7xl items-center justify-between gap-6 px-gutter-md py-2.5 sm:px-gutter-lg">
                    <Link href="/" aria-label="Leappoint home">
                        <BrandLogo light={isDiscoveryPage} />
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
                                    <span
                                        className={cn(
                                            'max-w-36 truncate',
                                            isDiscoveryPage
                                                ? 'font-display text-sm font-medium text-foreground'
                                                : 'font-label text-label-lg text-chalk',
                                        )}
                                    >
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
                                    className={cn(
                                        'hidden items-center px-4 py-2 transition-colors sm:inline-flex',
                                        isDiscoveryPage
                                            ? 'font-display text-sm font-medium text-muted-foreground hover:text-foreground'
                                            : 'font-label text-label-lg text-chalk hover:text-steel-muted',
                                    )}
                                >
                                    Log out
                                </Link>
                            </>
                        ) : (
                            <>
                                <Link
                                    href="/customer/login"
                                    className={cn(
                                        'hidden items-center px-4 py-2 transition-colors sm:inline-flex',
                                        isDiscoveryPage
                                            ? 'font-display text-sm font-medium text-muted-foreground hover:text-foreground'
                                            : 'font-label text-label-lg text-chalk hover:text-steel-muted',
                                    )}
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
                                    className={cn(
                                        'inline-flex size-9 items-center justify-center md:hidden',
                                        isDiscoveryPage
                                            ? 'rounded-lg text-foreground'
                                            : 'rounded-sharp text-chalk',
                                    )}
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
                                className={
                                    isDiscoveryPage
                                        ? 'w-72 border-border bg-card text-card-foreground'
                                        : 'template-palette w-72 border-steel-border bg-obsidian text-chalk'
                                }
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
                                                'px-3 py-2',
                                                isDiscoveryPage
                                                    ? cn(
                                                          'rounded-lg font-display text-sm font-medium',
                                                          isActive(item.href)
                                                              ? 'bg-foreground text-background'
                                                              : 'text-muted-foreground hover:text-foreground',
                                                      )
                                                    : cn(
                                                          'rounded-sharp font-label text-label-lg',
                                                          isActive(item.href)
                                                              ? 'bg-steel-surface text-chalk'
                                                              : 'text-steel-muted hover:text-chalk',
                                                      ),
                                            )}
                                        >
                                            {item.label}
                                        </Link>
                                    ))}
                                    <div
                                        className={cn(
                                            'mt-4 flex flex-col gap-2 border-t pt-4',
                                            isDiscoveryPage
                                                ? 'border-border'
                                                : 'border-steel-border',
                                        )}
                                    >
                                        {user && workspaceUrl ? (
                                            <>
                                                <div className="flex items-center gap-3 px-3 py-1.5">
                                                    <span
                                                        aria-hidden="true"
                                                        className={cn(
                                                            'flex size-9 shrink-0 items-center justify-center rounded-full',
                                                            isDiscoveryPage
                                                                ? 'bg-muted font-display text-xs font-medium text-foreground'
                                                                : 'bg-bauhaus-blue font-mono text-mono-md text-white',
                                                        )}
                                                    >
                                                        {initials(user.name)}
                                                    </span>
                                                    <span className="min-w-0 leading-tight">
                                                        <span
                                                            className={cn(
                                                                'block truncate',
                                                                isDiscoveryPage
                                                                    ? 'font-display text-sm font-medium text-foreground'
                                                                    : 'font-label text-label-lg text-chalk',
                                                            )}
                                                        >
                                                            {user.name}
                                                        </span>
                                                        <span
                                                            className={cn(
                                                                'block truncate',
                                                                isDiscoveryPage
                                                                    ? 'font-body text-sm font-light text-muted-foreground'
                                                                    : 'font-body text-body-sm text-steel-muted',
                                                            )}
                                                        >
                                                            {user.email}
                                                        </span>
                                                    </span>
                                                </div>
                                                <Link
                                                    href={workspaceUrl}
                                                    onClick={() =>
                                                        setMenuOpen(false)
                                                    }
                                                    className={cn(
                                                        'inline-flex items-center justify-center px-4 py-2.5',
                                                        isDiscoveryPage
                                                            ? 'rounded-lg bg-foreground font-display text-sm font-medium text-background'
                                                            : 'rounded-full bg-bauhaus-blue font-label text-label-lg text-white',
                                                    )}
                                                >
                                                    {workspaceLabel}
                                                </Link>
                                                <Link
                                                    href={logout()}
                                                    as="button"
                                                    onClick={() =>
                                                        router.flushAll()
                                                    }
                                                    className={cn(
                                                        'inline-flex items-center justify-center gap-2 px-4 py-2.5',
                                                        isDiscoveryPage
                                                            ? 'rounded-lg border border-border font-display text-sm font-medium text-foreground'
                                                            : 'rounded-full border border-steel-border font-label text-label-lg text-chalk',
                                                    )}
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
                                                    className={cn(
                                                        'inline-flex items-center justify-center px-4 py-2.5',
                                                        isDiscoveryPage
                                                            ? 'rounded-lg border border-border font-display text-sm font-medium text-foreground'
                                                            : 'rounded-full border border-steel-border font-label text-label-lg text-chalk',
                                                    )}
                                                >
                                                    Sign in
                                                </Link>
                                                <Link
                                                    href="/customer/register"
                                                    onClick={() =>
                                                        setMenuOpen(false)
                                                    }
                                                    className={cn(
                                                        'inline-flex items-center justify-center px-4 py-2.5',
                                                        isDiscoveryPage
                                                            ? 'rounded-lg bg-foreground font-display text-sm font-medium text-background'
                                                            : 'rounded-full bg-bauhaus-blue font-label text-label-lg text-white',
                                                    )}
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

            <footer
                className={
                    isDiscoveryPage
                        ? 'border-t border-border bg-white py-10 text-foreground dark:bg-[#17181d]'
                        : 'template-palette border-t border-steel-border bg-obsidian py-6 text-chalk'
                }
            >
                <div className="mx-auto grid max-w-7xl gap-6 px-gutter-md sm:px-gutter-lg md:grid-cols-12">
                    <div className="flex flex-col gap-3 md:col-span-5">
                        <BrandLogo light={isDiscoveryPage} />
                        <p
                            className={cn(
                                'max-w-sm font-body text-pretty',
                                isDiscoveryPage
                                    ? 'text-sm font-light text-muted-foreground'
                                    : 'text-body-sm text-steel-muted',
                            )}
                        >
                            Find independent travel and visa-service providers,
                            book consultations, and track your case in one
                            place.
                        </p>
                    </div>
                    <nav
                        aria-label="Explore"
                        className="flex flex-col gap-3 md:col-span-3"
                    >
                        <p
                            className={
                                isDiscoveryPage
                                    ? 'font-display text-sm font-medium text-foreground'
                                    : 'font-mono text-mono-md text-chalk uppercase'
                            }
                        >
                            Explore
                        </p>
                        <ul
                            className={cn(
                                'flex flex-col gap-2 font-body',
                                isDiscoveryPage
                                    ? 'text-sm font-light text-muted-foreground'
                                    : 'text-body-sm text-steel-muted',
                            )}
                        >
                            {navItems.map((item) => (
                                <li key={item.href}>
                                    <Link
                                        href={item.href}
                                        className={cn(
                                            'transition-colors',
                                            isDiscoveryPage
                                                ? 'hover:text-foreground'
                                                : 'hover:text-chalk',
                                        )}
                                    >
                                        {item.label}
                                    </Link>
                                </li>
                            ))}
                        </ul>
                    </nav>
                    <div className="flex flex-col gap-3 md:col-span-4">
                        <p
                            className={
                                isDiscoveryPage
                                    ? 'font-display text-sm font-medium text-foreground'
                                    : 'font-mono text-mono-md text-chalk uppercase'
                            }
                        >
                            Good to know
                        </p>
                        <p
                            className={cn(
                                'font-body text-pretty',
                                isDiscoveryPage
                                    ? 'text-sm font-light text-muted-foreground'
                                    : 'text-body-sm text-steel-muted',
                            )}
                        >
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
