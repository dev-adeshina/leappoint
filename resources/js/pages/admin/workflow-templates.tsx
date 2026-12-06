import { Head } from '@inertiajs/react';
import { AdminWorkflowTemplatesSection } from '@/components/marketplace/admin-workflow-templates';
import type { AdminTemplateRow } from '@/components/marketplace/admin-workflow-templates';
import { PageHeader } from '@/components/marketplace/page-header';

export default function AdminWorkflowTemplates({
    categories,
    templates,
    responsibleParties,
}: {
    categories: { id: string; name: string }[];
    templates: AdminTemplateRow[];
    responsibleParties: string[];
}) {
    return (
        <>
            <Head title="Workflow templates" />
            <div className="flex flex-col gap-8">
                <PageHeader
                    title="Workflow templates"
                    description="Reusable milestone templates providers apply per case."
                />

                <AdminWorkflowTemplatesSection
                    templates={templates}
                    categories={categories}
                    responsibleParties={responsibleParties}
                />
            </div>
        </>
    );
}
