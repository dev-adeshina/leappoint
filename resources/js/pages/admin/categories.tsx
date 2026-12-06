import { Form, Head, router } from '@inertiajs/react';
import { ChevronDown, ListChecks } from 'lucide-react';
import { useState } from 'react';
import {
    MilestoneDraftEditor,
    emptyMilestone,
} from '@/components/marketplace/milestone-draft-editor';
import type { MilestoneDraft } from '@/components/marketplace/milestone-draft-editor';
import { PageHeader } from '@/components/marketplace/page-header';
import { StatusBadge } from '@/components/marketplace/status-badge';
import { TemplateEditForm } from '@/components/marketplace/template-edit-form';
import { Button } from '@/components/ui/button';
import {
    Card,
    CardContent,
    CardDescription,
    CardHeader,
    CardTitle,
} from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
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
    serviceCategoryId: string;
    category: string;
    status: string;
    steps: {
        id: string;
        name: string;
        description: string;
        responsibleParty: string;
    }[];
}

const inputClasses = 'h-11 rounded-lg bg-white';
const selectClasses =
    'border-input focus-visible:ring-ring h-11 w-full rounded-lg border bg-white px-3 text-sm shadow-sm outline-none focus-visible:ring-[3px]';

export default function AdminCategories({
    categories,
    templates,
    responsibleParties,
}: {
    categories: CategoryRow[];
    templates: TemplateRow[];
    responsibleParties: string[];
}) {
    const [expandedId, setExpandedId] = useState<string | null>(
        templates[0]?.id ?? null,
    );
    const [milestones, setMilestones] = useState<MilestoneDraft[]>([
        emptyMilestone(),
    ]);
    const [editingTemplateId, setEditingTemplateId] = useState<string | null>(
        null,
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

                    <Card className="py-0">
                        <CardContent className="px-5 py-5">
                            <Form
                                action="/admin/categories"
                                method="post"
                                disableWhileProcessing
                                className="grid gap-3 sm:grid-cols-[1fr_1.5fr_160px_auto] sm:items-end"
                            >
                                {({ processing, errors }) => (
                                    <>
                                        <div className="grid gap-1">
                                            <Label htmlFor="category-name">
                                                Name
                                            </Label>
                                            <Input
                                                id="category-name"
                                                name="name"
                                                required
                                                className={inputClasses}
                                            />
                                            {errors.name ? (
                                                <p
                                                    role="alert"
                                                    className="text-sm font-medium text-red-600"
                                                >
                                                    {errors.name}
                                                </p>
                                            ) : null}
                                        </div>
                                        <div className="grid gap-1">
                                            <Label htmlFor="category-description">
                                                Description
                                            </Label>
                                            <Input
                                                id="category-description"
                                                name="description"
                                                className={inputClasses}
                                            />
                                        </div>
                                        <div className="grid gap-1">
                                            <Label htmlFor="category-status">
                                                Status
                                            </Label>
                                            <select
                                                id="category-status"
                                                name="status"
                                                className={selectClasses}
                                            >
                                                <option value="active">
                                                    Active
                                                </option>
                                                <option value="inactive">
                                                    Inactive
                                                </option>
                                            </select>
                                        </div>
                                        <Button
                                            type="submit"
                                            variant="outline"
                                            disabled={processing}
                                        >
                                            Add category
                                        </Button>
                                    </>
                                )}
                            </Form>
                        </CardContent>
                    </Card>

                    <Card className="overflow-hidden py-0">
                        <div className="overflow-x-auto">
                            <table className="w-full min-w-[680px] text-left text-sm">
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
                                            <td className="flex items-center gap-2 px-5 py-3.5">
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
                                                <Button
                                                    size="sm"
                                                    variant="ghost"
                                                    onClick={() =>
                                                        router.patch(
                                                            `/admin/categories/${category.id}`,
                                                            {
                                                                status:
                                                                    category.status ===
                                                                    'active'
                                                                        ? 'inactive'
                                                                        : 'active',
                                                            },
                                                            {
                                                                preserveScroll: true,
                                                            },
                                                        )
                                                    }
                                                >
                                                    {category.status ===
                                                    'active'
                                                        ? 'Deactivate'
                                                        : 'Activate'}
                                                </Button>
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

                    <Card className="py-0">
                        <CardHeader className="px-5 pt-5 pb-2">
                            <CardTitle className="text-base">
                                New template
                            </CardTitle>
                        </CardHeader>
                        <CardContent className="px-5 pb-5">
                            <Form
                                action="/admin/workflow-templates"
                                method="post"
                                disableWhileProcessing
                                onSuccess={() =>
                                    setMilestones([emptyMilestone()])
                                }
                                className="flex flex-col gap-4"
                            >
                                {({ processing, errors }) => (
                                    <>
                                        <div className="grid gap-3 sm:grid-cols-2">
                                            <div className="grid gap-1">
                                                <Label htmlFor="template-name">
                                                    Template name
                                                </Label>
                                                <Input
                                                    id="template-name"
                                                    name="name"
                                                    required
                                                    className={inputClasses}
                                                />
                                                {errors.name ? (
                                                    <p
                                                        role="alert"
                                                        className="text-sm font-medium text-red-600"
                                                    >
                                                        {errors.name}
                                                    </p>
                                                ) : null}
                                            </div>
                                            <div className="grid gap-1">
                                                <Label htmlFor="template-category">
                                                    Service category
                                                </Label>
                                                <select
                                                    id="template-category"
                                                    name="serviceCategoryId"
                                                    className={selectClasses}
                                                >
                                                    <option value="">
                                                        All categories
                                                    </option>
                                                    {categories.map(
                                                        (category) => (
                                                            <option
                                                                key={
                                                                    category.id
                                                                }
                                                                value={
                                                                    category.id
                                                                }
                                                            >
                                                                {category.name}
                                                            </option>
                                                        ),
                                                    )}
                                                </select>
                                            </div>
                                        </div>

                                        <MilestoneDraftEditor
                                            milestones={milestones}
                                            responsibleParties={
                                                responsibleParties
                                            }
                                            onChange={setMilestones}
                                            error={errors.milestones}
                                        />

                                        <Button
                                            type="submit"
                                            variant="outline"
                                            className="w-fit"
                                            disabled={processing}
                                        >
                                            Create template
                                        </Button>
                                    </>
                                )}
                            </Form>
                        </CardContent>
                    </Card>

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
                                                <div className="flex items-center gap-2">
                                                    <StatusBadge
                                                        status={
                                                            template.status ===
                                                            'active'
                                                                ? 'approved'
                                                                : 'cancelled'
                                                        }
                                                        label={
                                                            template.status ===
                                                            'active'
                                                                ? 'Active'
                                                                : 'Archived'
                                                        }
                                                    />
                                                    <Button
                                                        type="button"
                                                        variant="ghost"
                                                        size="sm"
                                                        aria-expanded={
                                                            editingTemplateId ===
                                                            template.id
                                                        }
                                                        onClick={() =>
                                                            setEditingTemplateId(
                                                                editingTemplateId ===
                                                                    template.id
                                                                    ? null
                                                                    : template.id,
                                                            )
                                                        }
                                                    >
                                                        {editingTemplateId ===
                                                        template.id
                                                            ? 'Close'
                                                            : 'Edit'}
                                                    </Button>
                                                    <Button
                                                        type="button"
                                                        variant="outline"
                                                        size="sm"
                                                        onClick={() =>
                                                            router.patch(
                                                                `/admin/workflow-templates/${template.id}`,
                                                                {
                                                                    status:
                                                                        template.status ===
                                                                        'active'
                                                                            ? 'archived'
                                                                            : 'active',
                                                                },
                                                                {
                                                                    preserveScroll: true,
                                                                },
                                                            )
                                                        }
                                                    >
                                                        {template.status ===
                                                        'active'
                                                            ? 'Archive'
                                                            : 'Activate'}
                                                    </Button>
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
                                            </div>
                                            <CardDescription>
                                                {template.category} ·{' '}
                                                {template.steps.length} steps
                                            </CardDescription>
                                        </CardHeader>
                                        {editingTemplateId === template.id ? (
                                            <TemplateEditForm
                                                action={`/admin/workflow-templates/${template.id}`}
                                                name={template.name}
                                                serviceCategoryId={
                                                    template.serviceCategoryId
                                                }
                                                steps={template.steps}
                                                categories={categories}
                                                responsibleParties={
                                                    responsibleParties
                                                }
                                                onDone={() =>
                                                    setEditingTemplateId(null)
                                                }
                                                nameIdPrefix={`edit-admin-template-${template.id}`}
                                            />
                                        ) : null}
                                        {expanded ? (
                                            <CardContent className="px-5 pb-5">
                                                <ol className="flex list-decimal flex-col gap-1.5 ps-5 text-sm">
                                                    {template.steps.map(
                                                        (step) => (
                                                            <li
                                                                key={step.id}
                                                                className="text-pretty"
                                                            >
                                                                {step.name}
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
                                No workflow templates yet. Create one above.
                            </p>
                        )}
                    </div>
                </section>
            </div>
        </>
    );
}
