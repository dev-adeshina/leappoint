import { Link } from '@inertiajs/react';
import { Construction } from 'lucide-react';
import { EmptyState } from '@/components/marketplace/empty-state';
import { PageHeader } from '@/components/marketplace/page-header';
import { Button } from '@/components/ui/button';

/**
 * Temporary stand-in for screens scheduled in later build steps.
 * Each placeholder route is replaced by its real page in that step.
 */
export function PrototypePlaceholder({
    title,
    description,
    stepLabel,
    backHref,
    backLabel,
}: {
    title: string;
    description: string;
    stepLabel: string;
    backHref: string;
    backLabel: string;
}) {
    return (
        <div className="flex flex-col gap-6">
            <PageHeader title={title} description={description} />
            <EmptyState
                icon={Construction}
                title={`Planned for ${stepLabel}`}
                description="This screen is part of the Phase 1 UI build sequence and will be filled in with layout, styling and dummy data in its step. The navigation and route already exist so the flow can be reviewed."
                action={
                    <Button variant="outline" asChild>
                        <Link href={backHref}>{backLabel}</Link>
                    </Button>
                }
            />
        </div>
    );
}
