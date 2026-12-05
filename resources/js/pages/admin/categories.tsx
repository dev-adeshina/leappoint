import { Head } from '@inertiajs/react';
import { ChevronDown, ListChecks } from 'lucide-react';
import { useState } from 'react';
import { PageHeader } from '@/components/marketplace/page-header';
import { StatusBadge } from '@/components/marketplace/status-badge';
import { Button } from '@/components/ui/button';
import {
    Card,
    CardContent,
    CardDescription,
    CardHeader,
    CardTitle,
} from '@/components/ui/card';
import { cn } from '@/lib/utils';

interface CategoryRow {
    id: string;
    name: string;
    description: string;
    count: number;
    status: string;
}

interface TemplateRow {
    id: string;
    name: string;
    category: string;
    steps: string[];
}

export default function AdminCategories({
    categories,
    templates,
}: {
    categories: CategoryRow[];
    templates: TemplateRow[];
}) {
    const [expandedId, setExpandedId] = useState<string | null>(
        templates[0]?.id ?? null,
    );

    return (
        <>
            <Head title="Categories & workflow templates" />
            <div className="flex flex-col gap-8">
                <PageHeader
                    title="Categories & workflow templates"
                    description="Service categories customers browse by, and the reusable milestone templates providers apply per case."
                />

                <section
                    aria-labelledby="categories-heading"
                    className="flex flex-col gap-3"
                >
                    <h2 id="categories-heading" className="font-semibold">
                        Service categories
                    </h2>
                    <Card className="overflow-hidden py-0">
                        <div className="overflow-x-auto">
                            <table className="w-full min-w-[560px] text-left text-sm">
                                <thead>
                                    <tr className="border-b text-xs tracking-wide text-muted-foreground uppercase">
                                        <th
                                            scope="col"
                                            className="px-5 py-3 font-semibold"
                                        >
                                            Category
                                        </th>
                                        <th
                                            scope="col"
                                            className="px-5 py-3 font-semibold"
                                        >
                                            Description
                                        </th>
                                        <th
                                            scope="col"
                                            className="px-5 py-3 font-semibold"
                                        >
                                            Listings
                                        </th>
                                        <th
                                            scope="col"
                                            className="px-5 py-3 font-semibold"
                                        >
                                            Status
                                        </th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {categories.map((category) => (
                                        <tr
                                            key={category.id}
                                            className="border-b last:border-0"
                                        >
                                            <th
                                                scope="row"
                                                className="px-5 py-3.5 font-medium"
                                            >
                                                {category.name}
                                            </th>
                                            <td className="px-5 py-3.5 text-pretty text-muted-foreground">
                                                {category.description}
                                            </td>
                                            <td className="px-5 py-3.5">
                                                {category.count}
                                            </td>
                                            <td className="px-5 py-3.5">
                                                <StatusBadge
                                                    status={
                                                        category.status ===
                                                        'active'
                                                            ? 'approved'
                                                            : 'suspended'
                                                    }
                                                    label={
                                                        category.status ===
                                                        'active'
                                                            ? 'Active'
                                                            : 'Inactive'
                                                    }
                                                />
                                            </td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>
                    </Card>
                </section>

                <section
                    aria-labelledby="templates-heading"
                    className="flex flex-col gap-3"
                >
                    <div>
                        <h2 id="templates-heading" className="font-semibold">
                            Workflow templates
                        </h2>
                        <p className="text-sm text-pretty text-muted-foreground">
                            Providers copy a template into a case, then adapt
                            the milestones for that customer — editing a case
                            never changes the template.
                        </p>
                    </div>

                    <div className="flex flex-col gap-3">
                        {templates.length > 0 ? (
                            templates.map((template) => {
                                const expanded = expandedId === template.id;

                                return (
                                    <Card key={template.id} className="py-0">
                                        <CardHeader className="gap-1 px-5 pt-5 pb-2">
                                            <div className="flex flex-wrap items-center justify-between gap-2">
                                                <CardTitle className="flex items-center gap-2 text-base">
                                                    <ListChecks
                                                        aria-hidden="true"
                                                        className="size-4.5 text-primary"
                                                    />
                                                    {template.name}
                                                </CardTitle>
                                                <Button
                                                    type="button"
                                                    variant="outline"
                                                    size="sm"
                                                    aria-expanded={expanded}
                                                    onClick={() =>
                                                        setExpandedId(
                                                            expanded
                                                                ? null
                                                                : template.id,
                                                        )
                                                    }
                                                >
                                                    {expanded
                                                        ? 'Hide steps'
                                                        : 'View steps'}
                                                    <ChevronDown
                                                        aria-hidden="true"
                                                        className={cn(
                                                            'transition-transform',
                                                            expanded &&
                                                                'rotate-180',
                                                        )}
                                                    />
                                                </Button>
                                            </div>
                                            <CardDescription>
                                                {template.category} ·{' '}
                                                {template.steps.length} steps
                                            </CardDescription>
                                        </CardHeader>
                                        {expanded ? (
                                            <CardContent className="px-5 pb-5">
                                                <ol className="flex list-decimal flex-col gap-1.5 ps-5 text-sm">
                                                    {template.steps.map(
                                                        (step) => (
                                                            <li
                                                                key={step}
                                                                className="text-pretty"
                                                            >
                                                                {step}
                                                            </li>
                                                        ),
                                                    )}
                                                </ol>
                                            </CardContent>
                                        ) : null}
                                    </Card>
                                );
                            })
                        ) : (
                            <p className="text-sm text-muted-foreground">
                                No workflow templates yet. Providers can create
                                them from their case workspace in the live
                                product.
                            </p>
                        )}
                    </div>
                </section>
            </div>
        </>
    );
}
