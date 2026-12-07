import { Link, router, usePage } from '@inertiajs/react';
import { Bell, LogOut, PlaneTakeoff, Search } from 'lucide-react';
import type { LucideIcon } from 'lucide-react';
import type { ReactNode } from 'react';
import { Fragment } from 'react';
import { Pagination } from '@/components/marketplace/pagination';
import { Avatar, AvatarFallback } from '@/components/ui/avatar';
import { cn } from '@/lib/utils';
import { logout } from '@/routes';
import type { Auth } from '@/types';

export interface WorkspaceNavItem {
    title: string;
    href: string;
    icon: LucideIcon;
    badge?: number;
    /** Optional sidebar section heading (ChronoTask reference pattern). */
    group?: string;
}

function isActive(path: string, href: string): boolean {
    if (href === '/customer' || href === '/provider' || href === '/admin') {
        return path === href;
    }

    return path === href || path.startsWith(`${href}/`);
}

function BrandMark() {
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

function initials(name: string): string {
    return name
        .split(' ')
        .map((part) => part[0])
        .slice(0, 2)
        .join('')
        .toUpperCase();
}

/**
 * Shared shell for the customer, provider and admin workspaces.
 * Each area configures its own grouped nav + persona; the shell is
 * identical so behaviour (active states, topbar, mobile nav, prototype
 * banner) stays consistent across areas.
 */
export function WorkspaceLayout({
    areaLabel,
    navItems,
    user,
    utilityHref,
    children,
}: {
    areaLabel: string;
    navItems: WorkspaceNavItem[];
    user: { name: string; roleLabel: string };
    /** Destination for the topbar bell (notifications / messages / support). */
    utilityHref?: string;
    children: ReactNode;
}) {
    const { url } = usePage();
    const path = url.split('?')[0];
    const authUser =
        (usePage().props.auth as Auth | undefined)?.user ?? null;
    const handleLogout = () => router.flushAll();
    const pagination = usePage().props.pagination as
        | import('@/components/marketplace/pagination').PaginationMeta
        | undefined;
    const activeItem =
        navItems.find((item) => isActive(path, item.href)) ?? navItems[0];
    const utilityBadge = navItems.find((item) => item.badge)?.badge;
    const todayLabel = new Intl.DateTimeFormat('en-GB', {
        weekday: 'long',
        day: 'numeric',
        month: 'long',
        year: 'numeric',
    }).format(new Date());

    return (
        <div className="flex min-h-screen flex-col">
            <a
                href="#main-content"
                className="template-palette sr-only focus:not-sr-only focus:absolute focus:z-50 focus:m-2 focus:rounded-full focus:bg-bauhaus-blue focus:px-4 focus:py-2 focus:font-label focus:text-white"
            >
                Skip to content
            </a>
            <div className="flex flex-1 items-start">
                <aside className="template-palette sticky top-0 hidden h-screen w-[280px] shrink-0 flex-col border-e border-steel-border bg-obsidian text-chalk lg:flex">
                    <div className="border-b border-steel-border px-5 py-3">
                        <Link href="/" aria-label="Leappoint home">
                            <BrandMark />
                        </Link>
                        <p className="mt-3 font-mono text-mono-md tracking-widest text-bauhaus-ochre uppercase">
                            {areaLabel}
                        </p>
                    </div>
                    <nav
                        aria-label={areaLabel}
                        className="flex-1 overflow-y-auto p-3"
                    >
                        <ul className="flex flex-col gap-1">
                            {navItems.map((item, index) => {
                                const active = isActive(path, item.href);
                                const Icon = item.icon;
                                const showGroup =
                                    item.group &&
                                    item.group !== navItems[index - 1]?.group;

                                return (
                                    <Fragment key={item.href}>
                                        {showGroup ? (
                                            <li
                                                aria-hidden="true"
                                                className="mt-3 mb-1 flex items-center gap-2 px-3 font-mono text-label-sm tracking-widest text-steel-muted uppercase first:mt-0"
                                            >
                                                <span className="size-2 rounded-[2px] bg-bauhaus-red" />
                                                {item.group}
                                            </li>
                                        ) : null}
                                        <li>
                                            <Link
                                                href={item.href}
                                                aria-current={
                                                    active ? 'page' : undefined
                                                }
                                                className={cn(
                                                    'flex items-center gap-3 rounded-sharp px-3 py-2 font-label text-label-lg transition-colors',
                                                    active
                                                        ? 'bg-bauhaus-blue text-white'
                                                        : 'text-steel-muted hover:bg-steel-surface hover:text-chalk',
                                                )}
                                            >
                                                <Icon
                                                    aria-hidden="true"
                                                    className="size-4.5 shrink-0"
                                                />
                                                <span className="min-w-0 flex-1 truncate">
                                                    {item.title}
                                                </span>
                                                {item.badge ? (
                                                    <span
                                                        aria-label={`${item.badge} unread`}
                                                        className={cn(
                                                            'flex min-w-5 items-center justify-center rounded-sharp px-1.5 font-label text-label-md font-semibold',
                                                            active
                                                                ? 'bg-white text-obsidian'
                                                                : 'bg-bauhaus-red text-white',
                                                        )}
                                                    >
                                                        {item.badge}
                                                    </span>
                                                ) : null}
                                            </Link>
                                        </li>
                                    </Fragment>
                                );
                            })}
                        </ul>
                    </nav>
                    <div className="border-t border-steel-border p-3">
                        <div className="flex items-center gap-3 rounded-sharp px-2 py-1.5">
                            <Avatar className="size-9">
                                <AvatarFallback className="rounded-sharp bg-bauhaus-blue font-mono text-mono-md text-white">
                                    {initials(user.name)}
                                </AvatarFallback>
                            </Avatar>
                            <span className="min-w-0 leading-tight">
                                <span className="block truncate font-label text-label-lg text-chalk">
                                    {user.name}
                                </span>
                                <span className="block truncate font-body text-body-sm text-steel-muted">
                                    {user.roleLabel}
                                </span>
                            </span>
                        </div>
                        <Link
                            href="/"
                            className="mt-1 block rounded-sharp px-2 py-1.5 font-body text-body-md text-steel-muted transition-colors hover:text-chalk"
                        >
                            Back to public site
                        </Link>
                        {authUser ? (
                            <Link
                                href={logout()}
                                as="button"
                                onClick={handleLogout}
                                className="mt-0.5 flex w-full items-center gap-2 rounded-sharp px-2 py-1.5 font-body text-body-md text-steel-muted transition-colors hover:text-chalk"
                            >
                                <LogOut
                                    aria-hidden="true"
                                    className="size-4 shrink-0"
                                />
                                Log out
                            </Link>
                        ) : null}
                    </div>
                </aside>

                <div className="flex min-w-0 flex-1 flex-col">
                    <header className="template-palette sticky top-0 z-30 border-b border-steel-border bg-obsidian text-chalk lg:hidden">
                        <div className="flex items-center justify-between gap-3 px-5 py-2">
                            <Link href="/" aria-label="Leappoint home">
                                <BrandMark />
                            </Link>
                            <div className="flex items-center gap-2">
                                <span className="font-mono text-mono-md tracking-wide text-bauhaus-ochre uppercase">
                                    {areaLabel}
                                </span>
                                {authUser ? (
                                    <Link
                                        href={logout()}
                                        as="button"
                                        onClick={handleLogout}
                                        aria-label="Log out"
                                        title="Log out"
                                        className="flex size-9 shrink-0 items-center justify-center rounded-sharp text-chalk transition-colors hover:text-steel-muted"
                                    >
                                        <LogOut
                                            aria-hidden="true"
                                            className="size-5"
                                        />
                                    </Link>
                                ) : null}
                            </div>
                        </div>
                        <nav
                            aria-label={areaLabel}
                            className="flex gap-1 overflow-x-auto px-5 pb-2"
                        >
                            {navItems.map((item) => {
                                const active = isActive(path, item.href);
                                const Icon = item.icon;

                                return (
                                    <Link
                                        key={item.href}
                                        href={item.href}
                                        aria-current={
                                            active ? 'page' : undefined
                                        }
                                        className={cn(
                                            'flex shrink-0 items-center gap-1.5 rounded-full border px-3 py-1.5 font-label text-label-lg',
                                            active
                                                ? 'border-transparent bg-bauhaus-blue text-white'
                                                : 'border-steel-border text-steel-muted hover:text-chalk',
                                        )}
                                    >
                                        <Icon
                                            aria-hidden="true"
                                            className="size-4"
                                        />
                                        {item.title}
                                        {item.badge ? (
                                            <span
                                                className={cn(
                                                    'flex min-w-5 items-center justify-center rounded-full px-1 text-xs',
                                                    active
                                                        ? 'bg-white/25'
                                                        : 'bg-primary text-primary-foreground',
                                                )}
                                            >
                                                {item.badge}
                                            </span>
                                        ) : null}
                                    </Link>
                                );
                            })}
                        </nav>
                    </header>

                    <div className="sticky top-0 z-30 hidden items-center gap-4 border-b bg-background/85 px-8 py-2 backdrop-blur lg:flex lg:px-10">
                        <div className="min-w-0">
                            <p className="truncate font-title text-title-md">
                                {activeItem?.title ?? areaLabel}
                            </p>
                            <p className="font-body text-body-sm text-muted-foreground">
                                {todayLabel}
                            </p>
                        </div>
                        <div className="relative ms-auto hidden w-64 lg:block xl:w-80">
                            <Search
                                aria-hidden="true"
                                className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground"
                            />
                            <input
                                type="search"
                                aria-label="Search (prototype)"
                                placeholder="Search…"
                                className="h-9 w-full rounded-full border border-input bg-card ps-9 text-sm shadow-sm outline-none focus-visible:ring-[3px] focus-visible:ring-ring"
                            />
                        </div>
                        {utilityHref ? (
                            <Link
                                href={utilityHref}
                                aria-label={
                                    utilityBadge
                                        ? `Open updates, ${utilityBadge} unread`
                                        : 'Open updates'
                                }
                                className="relative flex size-9 shrink-0 items-center justify-center rounded-full border transition-colors hover:bg-accent"
                            >
                                <Bell aria-hidden="true" className="size-4.5" />
                                {utilityBadge ? (
                                    <span
                                        aria-hidden="true"
                                        className="absolute -top-1 -right-1 flex min-w-5 items-center justify-center rounded-full bg-primary px-1 text-[11px] font-semibold text-primary-foreground"
                                    >
                                        {utilityBadge}
                                    </span>
                                ) : null}
                            </Link>
                        ) : null}
                        <div className="hidden items-center gap-2.5 xl:flex">
                            <Avatar className="size-9">
                                <AvatarFallback className="bg-bauhaus-blue font-semibold text-white">
                                    {initials(user.name)}
                                </AvatarFallback>
                            </Avatar>
                            <span className="leading-tight">
                                <span className="block text-sm font-medium">
                                    {user.name}
                                </span>
                                <span className="block text-xs text-muted-foreground">
                                    {user.roleLabel}
                                </span>
                            </span>
                        </div>
                        {authUser ? (
                            <Link
                                href={logout()}
                                as="button"
                                onClick={handleLogout}
                                aria-label="Log out"
                                title="Log out"
                                className="flex size-9 shrink-0 items-center justify-center rounded-full border transition-colors hover:bg-accent"
                            >
                                <LogOut aria-hidden="true" className="size-4.5" />
                            </Link>
                        ) : null}
                    </div>

                    <main
                        id="main-content"
                        className="mx-auto w-full max-w-[1440px] flex-1 p-6 sm:p-8 lg:p-10"
                    >
                        {children}
                        {pagination ? <Pagination meta={pagination} /> : null}
                    </main>
                </div>
            </div>
        </div>
    );
}
