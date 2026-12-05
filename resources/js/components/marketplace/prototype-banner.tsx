import { Link, usePage } from '@inertiajs/react';
import { FlaskConical } from 'lucide-react';
import { cn } from '@/lib/utils';

const areas = [
    { label: 'Public', href: '/', prefix: 'public' },
    { label: 'Customer', href: '/customer', prefix: 'customer' },
    { label: 'Provider', href: '/provider', prefix: 'provider' },
    { label: 'Admin', href: '/admin', prefix: 'admin' },
] as const;

/**
 * Marks every prototype screen as dummy data and lets reviewers jump
 * between the four experience areas. Removed/replaced when pages are
 * wired to auth + real data in the backend phase.
 */
export function PrototypeBanner() {
    const { url } = usePage();
    const path = url.split('?')[0];

    const activeArea = areas.find((area) =>
        area.href === '/'
            ? path === '/' ||
              path.startsWith('/services') ||
              path.startsWith('/flights')
            : path.startsWith(area.href),
    )?.prefix;

    return (
        <div className="border-b border-amber-200 bg-amber-50 text-amber-950 dark:border-amber-900 dark:bg-amber-950 dark:text-amber-100">
            <div className="mx-auto flex max-w-[1440px] flex-wrap items-center gap-x-4 gap-y-2 px-4 py-2 sm:px-6">
                <p className="flex items-center gap-2 text-xs font-medium sm:text-sm">
                    <FlaskConical
                        aria-hidden="true"
                        className="size-4 shrink-0"
                    />
                    Prototype preview — dummy data only, not live records.
                </p>
                <nav
                    aria-label="Prototype area switcher"
                    className="ms-auto flex items-center gap-1"
                >
                    {areas.map((area) => (
                        <Link
                            key={area.prefix}
                            href={area.href}
                            aria-current={
                                activeArea === area.prefix ? 'page' : undefined
                            }
                            className={cn(
                                'rounded-full px-2.5 py-1 text-xs font-medium transition-colors',
                                activeArea === area.prefix
                                    ? 'bg-amber-950 text-amber-50 dark:bg-amber-100 dark:text-amber-950'
                                    : 'hover:bg-amber-100 dark:hover:bg-amber-900',
                            )}
                        >
                            {area.label}
                        </Link>
                    ))}
                </nav>
            </div>
        </div>
    );
}
