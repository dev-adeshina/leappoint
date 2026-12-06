import { Form } from '@inertiajs/react';
import { useState } from 'react';
import {
    MilestoneDraftEditor,
    emptyMilestone,
} from '@/components/marketplace/milestone-draft-editor';
import type { MilestoneDraft } from '@/components/marketplace/milestone-draft-editor';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';

export interface TemplateStepDraft {
    id: string;
    name: string;
    description: string;
    responsibleParty: string;
}

const inputClasses = 'h-11 rounded-lg bg-white';
const selectClasses =
    'border-input focus-visible:ring-ring h-11 w-full rounded-lg border bg-white px-3 text-sm shadow-sm outline-none focus-visible:ring-[3px]';

/**
 * Inline edit form for a workflow template (provider and admin).
 * PATCHes name/category/milestones; the activate/archive toggle posts
 * only `status` to the same endpoint.
 */
export function TemplateEditForm({
    action,
    name,
    serviceCategoryId,
    steps,
    categories,
    responsibleParties,
    onDone,
    nameIdPrefix,
}: {
    action: string;
    name: string;
    serviceCategoryId: string;
    steps: TemplateStepDraft[];
    categories: { id: string; name: string }[];
    responsibleParties: string[];
    onDone: () => void;
    nameIdPrefix: string;
}) {
    const [milestones, setMilestones] = useState<MilestoneDraft[]>(
        steps.length > 0
            ? steps.map((step, index) => ({
                  // Offset keys avoid clashing with the create-form editor
                  // on the same page (ids only need uniqueness per list).
                  key: 5000 + index,
                  name: step.name,
                  description: step.description,
                  responsibleParty: step.responsibleParty,
              }))
            : [emptyMilestone()],
    );

    return (
        <Form
            action={action}
            method="patch"
            disableWhileProcessing
            onSuccess={onDone}
            className="flex flex-col gap-4 border-t px-5 py-4"
        >
            {({ processing, errors }) => (
                <>
                    <div className="grid gap-3 sm:grid-cols-2">
                        <div className="grid gap-1">
                            <Label htmlFor={`${nameIdPrefix}-name`}>
                                Template name
                            </Label>
                            <Input
                                id={`${nameIdPrefix}-name`}
                                name="name"
                                defaultValue={name}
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
                            <Label htmlFor={`${nameIdPrefix}-category`}>
                                Service category
                            </Label>
                            <select
                                id={`${nameIdPrefix}-category`}
                                name="serviceCategoryId"
                                defaultValue={serviceCategoryId}
                                className={selectClasses}
                            >
                                <option value="">All categories</option>
                                {categories.map((category) => (
                                    <option
                                        key={category.id}
                                        value={category.id}
                                    >
                                        {category.name}
                                    </option>
                                ))}
                            </select>
                        </div>
                    </div>

                    <MilestoneDraftEditor
                        milestones={milestones}
                        responsibleParties={responsibleParties}
                        onChange={setMilestones}
                        error={errors.milestones}
                    />

                    <div className="flex flex-wrap gap-2">
                        <Button type="submit" size="sm" disabled={processing}>
                            Save template
                        </Button>
                        <Button
                            type="button"
                            size="sm"
                            variant="ghost"
                            onClick={onDone}
                        >
                            Cancel
                        </Button>
                    </div>
                </>
            )}
        </Form>
    );
}
