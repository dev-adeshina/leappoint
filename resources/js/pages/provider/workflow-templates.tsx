import { Form, Head, router } from '@inertiajs/react';
import { ListChecks } from 'lucide-react';
import { useState } from 'react';
import {
    MilestoneDraftEditor,
    emptyMilestone,
    responsiblePartyLabel,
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

interface TemplateStep {
    id: string;
    name: string;
    description: string;
    responsibleParty: string;
}

interface TemplateRow {
    id: string;
    name: string;
    serviceCategoryId: string;
    category: string;
    status: string;
    steps: TemplateStep[];
}

const inputClasses = 'h-11 rounded-lg bg-white';
const selectClasses =
    'border-input focus-visible:ring-ring h-11 w-full rounded-lg border bg-white px-3 text-sm shadow-sm outline-none focus-visible:ring-[3px]';

export default function ProviderWorkflowTemplates({
    templates,
    categories,
    providerAccounts,
    responsibleParties,
}: {
    templates: TemplateRow[];
    categories: { id: string; name: string }[];
    providerAccounts: { id: string; name: string }[];
    responsibleParties: string[];
}) {
    const [milestones, setMilestones] = useState<MilestoneDraft[]>([
        emptyMilestone(),
    ]);
    const [editingId, setEditingId] = useState<string | null>(null);

    return (
        <>
            <Head title="Workflow templates" />
            <div className="flex flex-col gap-8">
                <PageHeader
                    title="Workflow templates"
                    description="Reusable milestone sequences for your cases. Applying a template copies its steps into one case, so later edits never change the template."
                />

                <section
                    aria-labelledby="create-template"
                    className="flex flex-col gap-3"
                >
                    <h2 id="create-template" className="font-semibold">
                        New template
                    </h2>

                    {providerAccounts.length > 0 ? (
                        <Card className="py-0">
                            <CardContent className="px-5 py-5">
                                <Form
                                    action="/provider/workflow-templates"
                                    method="post"
                                    disableWhileProcessing
                                    onSuccess={() =>
                                        setMilestones([emptyMilestone()])
                                    }
                                    className="flex flex-col gap-4"
                                >
                                    {({ processing, errors }) => (
                                        <>
                                            <div className="grid gap-4 sm:grid-cols-3">
                                                <div className="grid gap-2">
                                                    <Label htmlFor="template-account">
                                                        Provider account
                                                    </Label>
                                                    <select
                                                        id="template-account"
                                                        name="providerAccountId"
                                                        required
                                                        className={
                                                            selectClasses
                                                        }
                                                    >
                                                        {providerAccounts.map(
                                                            (account) => (
                                                                <option
                                                                    key={
                                                                        account.id
                                                                    }
                                                                    value={
                                                                        account.id
                                                                    }
                                                                >
                                                                    {
                                                                        account.name
                                                                    }
                                                                </option>
                                                            ),
                                                        )}
                                                    </select>
                                                </div>
                                                <div className="grid gap-2">
                                                    <Label htmlFor="template-name">
                                                        Template name
                                                    </Label>
                                                    <Input
                                                        id="template-name"
                                                        name="name"
                                                        required
                                                        className={inputClasses}
                                                    />
                                                </div>
                                                <div className="grid gap-2">
                                                    <Label htmlFor="template-category">
                                                        Service category
                                                    </Label>
                                                    <select
                                                        id="template-category"
                                                        name="serviceCategoryId"
                                                        className={
                                                            selectClasses
                                                        }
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
                                                                    {
                                                                        category.name
                                                                    }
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
                    ) : (
                        <p className="text-sm text-muted-foreground">
                            You need an approved provider account before
                            creating workflow templates.
                        </p>
                    )}
                </section>

                <section
                    aria-labelledby="my-templates"
                    className="flex flex-col gap-3"
                >
                    <h2 id="my-templates" className="font-semibold">
                        Your templates
                    </h2>

                    {templates.length > 0 ? (
                        templates.map((template) => (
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
                                                    template.status === 'active'
                                                        ? 'approved'
                                                        : 'cancelled'
                                                }
                                                label={
                                                    template.status === 'active'
                                                        ? 'Active'
                                                        : 'Archived'
                                                }
                                            />
                                            <Button
                                                size="sm"
                                                variant="ghost"
                                                aria-expanded={
                                                    editingId === template.id
                                                }
                                                onClick={() =>
                                                    setEditingId(
                                                        editingId ===
                                                            template.id
                                                            ? null
                                                            : template.id,
                                                    )
                                                }
                                            >
                                                {editingId === template.id
                                                    ? 'Close'
                                                    : 'Edit'}
                                            </Button>
                                            <Button
                                                size="sm"
                                                variant="outline"
                                                onClick={() =>
                                                    router.patch(
                                                        `/provider/workflow-templates/${template.id}`,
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
                                                {template.status === 'active'
                                                    ? 'Archive'
                                                    : 'Activate'}
                                            </Button>
                                        </div>
                                    </div>
                                    <CardDescription>
                                        {template.category} ·{' '}
                                        {template.steps.length} steps
                                    </CardDescription>
                                </CardHeader>
                                {editingId === template.id ? (
                                    <TemplateEditForm
                                        action={`/provider/workflow-templates/${template.id}`}
                                        name={template.name}
                                        serviceCategoryId={
                                            template.serviceCategoryId
                                        }
                                        steps={template.steps}
                                        categories={categories}
                                        responsibleParties={responsibleParties}
                                        onDone={() => setEditingId(null)}
                                        nameIdPrefix={`edit-template-${template.id}`}
                                    />
                                ) : null}
                                <CardContent className="px-5 pb-5">
                                    <ol className="flex list-decimal flex-col gap-1.5 ps-5 text-sm">
                                        {template.steps.map((step) => (
                                            <li
                                                key={step.id}
                                                className="text-pretty"
                                            >
                                                {step.name}
                                                <span className="text-muted-foreground">
                                                    {' '}
                                                    ·{' '}
                                                    {responsiblePartyLabel(
                                                        step.responsibleParty,
                                                    )}
                                                </span>
                                            </li>
                                        ))}
                                    </ol>
                                </CardContent>
                            </Card>
                        ))
                    ) : (
                        <p className="text-sm text-muted-foreground">
                            No templates yet. Create one above and apply it from
                            a case workspace.
                        </p>
                    )}
                </section>
            </div>
        </>
    );
}
