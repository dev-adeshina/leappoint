import { Link, router, usePage } from '@inertiajs/react';
import { Bell, ChevronRight, LogOut, PlaneTakeoff, Search } from 'lucide-react';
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

function BrandMark({
    subtitle = 'Travel Services Marketplace',
}: {
    subtitle?: string;
}) {
    return (
        <span className="flex items-center gap-3">
            <span className="flex size-9 shrink-0 items-center justify-center rounded-[10px] bg-foreground text-background">
                <PlaneTakeoff aria-hidden="true" className="size-5" />
            </span>
            <span className="flex min-w-0 flex-col leading-tight">
                <span className="font-display text-[17px] font-semibold tracking-[-0.01em]">
                    Leappoint
                </span>
                <span className="truncate font-body text-xs font-light text-muted-foreground">
                    {subtitle}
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
 *
 * Visual treatment follows the Cermo reference: white sidebar with a
 * black active nav pill and sidebar search, floating white header
 * bars, and white cards on an oklch(98.5% 0 0) canvas that stays
 * visible around every card (see `.workspace-shell` in app.css).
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
        <div className="workspace-shell compact-controls flex min-h-screen flex-col bg-[oklch(98.5%_0_0)] font-body text-foreground dark:bg-[#101114]">
            <a
                href="#main-content"
                className="sr-only focus:not-sr-only focus:absolute focus:z-50 focus:m-2 focus:rounded-lg focus:bg-foreground focus:px-4 focus:py-2 focus:text-background"
            >
                Skip to content
            </a>
            <div className="flex flex-1 items-start">
                <aside className="sticky top-0 hidden h-screen w-[264px] shrink-0 flex-col border-e border-border bg-white dark:bg-[#17181d] lg:flex">
                    <div className="px-5 pt-5">
                        <Link href="/" aria-label="Leappoint home">
                            <BrandMark subtitle={areaLabel} />
                        </Link>
                    </div>
                    <div className="px-4 pt-5">
                        <div className="relative">
                            <Search
                                aria-hidden="true"
                                className="pointer-events-none absolute top-1/2 left-3.5 size-4 -translate-y-1/2 text-muted-foreground"
                            />
                            <input
                                type="search"
                                aria-label="Search (prototype)"
                                placeholder="Search anything…"
                                className="h-9 w-full rounded-[10px] border border-input bg-card ps-10 pe-3 font-body text-[13px] font-light shadow-none outline-none placeholder:text-muted-foreground focus-visible:ring-[3px] focus-visible:ring-ring"
                            />
                        </div>
                    </div>
                    <nav
                        aria-label={areaLabel}
                        className="flex-1 overflow-y-auto px-4 pt-3 pb-4"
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
                                                className="px-3 pt-4 pb-1.5 font-body text-[11px] font-normal tracking-[0.1em] text-muted-foreground uppercase first:pt-1"
                                            >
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
                                                    'flex h-9 items-center gap-2.5 rounded-[10px] px-3 text-sm leading-5 transition-colors',
                                                    active
                                                        ? 'bg-foreground font-display font-medium text-background'
                                                        : 'font-body font-normal text-muted-foreground hover:bg-muted hover:text-foreground',
                                                )}
                                            >
                                                <Icon
                                                    aria-hidden="true"
                                                    className="size-4 shrink-0"
                                                />
                                                <span className="min-w-0 flex-1 truncate">
                                                    {item.title}
                                                </span>
                                                {item.badge ? (
                                                    <span
                                                        aria-label={`${item.badge} unread`}
                                                        className={cn(
                                                            'flex h-5 min-w-5 items-center justify-center rounded-full px-1.5 font-display text-[11px] font-medium tabular-nums',
                                                            active
                                                                ? 'bg-background/20 text-background'
                                                                : 'bg-muted text-muted-foreground',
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
                    <div className="border-t border-border p-4">
                        <div className="flex items-center gap-3 px-1">
                            <Avatar className="size-9 shrink-0">
                                <AvatarFallback className="bg-muted font-display text-xs font-medium text-foreground">
                                    {initials(user.name)}
                                </AvatarFallback>
                            </Avatar>
                            <span className="min-w-0 flex-1 leading-tight">
                                <span className="block truncate font-display text-[13px] font-medium">
                                    {user.name}
                                </span>
                                <span className="block truncate font-body text-xs font-light text-muted-foreground">
                                    {user.roleLabel}
                                </span>
                            </span>
                            {authUser ? (
                                <Link
                                    href={logout()}
                                    as="button"
                                    onClick={handleLogout}
                                    aria-label="Log out"
                                    title="Log out"
                                    className="flex size-8 shrink-0 items-center justify-center rounded-lg text-muted-foreground transition-colors hover:bg-muted hover:text-foreground"
                                >
                                    <LogOut aria-hidden="true" className="size-4" />
                                </Link>
                            ) : null}
                        </div>
                        <Link
                            href="/"
                            className="mt-3 block px-1 font-body text-[13px] font-light text-muted-foreground transition-colors hover:text-foreground"
                        >
                            Back to public site
                        </Link>
                    </div>
                </aside>

                <div className="flex min-w-0 flex-1 flex-col px-4 pt-4 sm:px-6 lg:px-6 lg:pt-5 xl:px-8">
                    <header className="sticky top-4 z-30 rounded-2xl border border-border bg-card shadow-[0_1px_2px_rgb(21_23_27/0.04)] lg:hidden">
                        <div className="flex items-center justify-between gap-3 px-5 pt-4 pb-3">
                            <Link href="/" aria-label="Leappoint home">
                                <BrandMark />
                            </Link>
                            <div className="flex items-center gap-2">
                                <span className="hidden font-body text-xs font-normal tracking-[0.08em] text-muted-foreground uppercase sm:inline">
                                    {areaLabel}
                                </span>
                                {authUser ? (
                                    <Link
                                        href={logout()}
                                        as="button"
                                        onClick={handleLogout}
                                        aria-label="Log out"
                                        title="Log out"
                                        className="flex size-9 shrink-0 items-center justify-center rounded-lg text-foreground transition-colors hover:bg-muted"
                                    >
                                        <LogOut
                                            aria-hidden="true"
                                            className="size-5"
                                        />
                                    </Link>
                                ) : null}
                            </div>
                        </div>
                        <div className="px-5 pb-3">
                            <div className="relative">
                                <Search
                                    aria-hidden="true"
                                    className="pointer-events-none absolute top-1/2 left-3.5 size-4 -translate-y-1/2 text-muted-foreground"
                                />
                                <input
                                    type="search"
                                    aria-label="Search (prototype)"
                                    placeholder="Search anything…"
                                    className="h-9 w-full rounded-[10px] border border-input bg-card ps-10 pe-3 font-body text-[13px] font-light shadow-none outline-none placeholder:text-muted-foreground focus-visible:ring-[3px] focus-visible:ring-ring"
                                />
                            </div>
                        </div>
                        <nav
                            aria-label={areaLabel}
                            className="flex gap-1.5 overflow-x-auto px-5 pb-4"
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
                                            'flex h-8 shrink-0 items-center gap-1.5 rounded-full border px-3 text-[13px]',
                                            active
                                                ? 'border-transparent bg-foreground font-display font-medium text-background'
                                                : 'border-border bg-card font-body font-normal text-muted-foreground hover:text-foreground',
                                        )}
                                    >
                                        <Icon
                                            aria-hidden="true"
                                            className="size-3.5"
                                        />
                                        {item.title}
                                        {item.badge ? (
                                            <span
                                                className={cn(
                                                    'flex min-w-5 items-center justify-center rounded-full px-1 font-display text-[11px] font-medium tabular-nums',
                                                    active
                                                        ? 'bg-background/20 text-background'
                                                        : 'bg-foreground text-background',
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

                    <div className="sticky top-5 z-30 hidden items-center gap-3 rounded-2xl border border-border bg-card px-5 py-3 shadow-[0_1px_2px_rgb(21_23_27/0.04)] lg:flex xl:px-6">
                        <nav
                            aria-label="Breadcrumb"
                            className="flex min-w-0 items-center gap-1.5"
                        >
                            <span className="truncate font-body text-[13px] font-normal text-muted-foreground">
                                {areaLabel}
                            </span>
                            <ChevronRight
                                aria-hidden="true"
                                className="size-3.5 shrink-0 text-muted-foreground"
                            />
                            <span
                                aria-current="page"
                                className="truncate font-display text-[13px] font-medium text-foreground"
                            >
                                {activeItem?.title ?? areaLabel}
                            </span>
                        </nav>
                        <p className="hidden font-body text-[13px] font-light text-muted-foreground xl:block">
                            {todayLabel}
                        </p>
                        <div className="ms-auto flex items-center gap-3">
                            {utilityHref ? (
                                <Link
                                    href={utilityHref}
                                    aria-label={
                                        utilityBadge
                                            ? `Open updates, ${utilityBadge} unread`
                                            : 'Open updates'
                                    }
                                    className="relative flex size-9 shrink-0 items-center justify-center rounded-lg border border-border bg-card transition-colors hover:bg-accent"
                                >
                                    <Bell aria-hidden="true" className="size-4.5" />
                                    {utilityBadge ? (
                                        <span
                                            aria-hidden="true"
                                            className="absolute -top-1 -right-1 flex h-4 min-w-4 items-center justify-center rounded-full bg-foreground px-1 font-display text-[10px] font-medium text-background tabular-nums"
                                        >
                                            {utilityBadge}
                                        </span>
                                    ) : null}
                                </Link>
                            ) : null}
                            <div className="hidden items-center gap-2.5 xl:flex">
                                <Avatar className="size-9">
                                    <AvatarFallback className="bg-muted font-display text-xs font-medium text-foreground">
                                        {initials(user.name)}
                                    </AvatarFallback>
                                </Avatar>
                                <span className="leading-tight">
                                    <span className="block font-display text-[13px] font-medium">
                                        {user.name}
                                    </span>
                                    <span className="block font-body text-xs font-light text-muted-foreground">
                                        {user.roleLabel}
                                    </span>
                                </span>
                            </div>
                        </div>
                    </div>

                    <main
                        id="main-content"
                        className="mx-auto w-full max-w-[1240px] flex-1 py-6 lg:py-8"
                    >
                        {children}
                        {pagination ? <Pagination meta={pagination} /> : null}
                    </main>
                </div>
            </div>
        </div>
    );
}
