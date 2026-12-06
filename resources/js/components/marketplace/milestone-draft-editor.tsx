import { Plus, Trash2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';

export interface MilestoneDraft {
    key: number;
    name: string;
    description: string;
    responsibleParty: string;
}

const inputClasses = 'h-11 rounded-lg bg-white';
const selectClasses =
    'border-input focus-visible:ring-ring h-11 w-full rounded-lg border bg-white px-3 text-sm shadow-sm outline-none focus-visible:ring-[3px]';

const partyLabels: Record<string, string> = {
    provider: 'Provider',
    customer: 'Customer',
    school: 'School',
    employer: 'Employer',
    external_authority: 'External authority',
    external_institution: 'External institution',
};

let nextMilestoneKey = 1;

export function responsiblePartyLabel(party: string): string {
    return partyLabels[party] ?? party;
}

export function emptyMilestone(): MilestoneDraft {
    return {
        key: nextMilestoneKey++,
        name: '',
        description: '',
        responsibleParty: 'provider',
    };
}

export function MilestoneDraftEditor({
    milestones,
    responsibleParties,
    onChange,
    error,
}: {
    milestones: MilestoneDraft[];
    responsibleParties: string[];
    onChange: (milestones: MilestoneDraft[]) => void;
    error?: string;
}) {
    const update = (
        key: number,
        field: keyof Omit<MilestoneDraft, 'key'>,
        value: string,
    ) => {
        onChange(
            milestones.map((milestone) =>
                milestone.key === key
                    ? { ...milestone, [field]: value }
                    : milestone,
            ),
        );
    };

    return (
        <div className="flex flex-col gap-3">
            <div className="flex items-center justify-between gap-2">
                <h3 className="text-sm font-semibold">Milestones</h3>
                <Button
                    type="button"
                    size="sm"
                    variant="outline"
                    onClick={() => onChange([...milestones, emptyMilestone()])}
                >
                    <Plus aria-hidden="true" />
                    Add step
                </Button>
            </div>

            {milestones.map((milestone, index) => (
                <div
                    key={milestone.key}
                    className="grid gap-3 rounded-lg border p-3 sm:grid-cols-[1fr_1.4fr_180px_auto] sm:items-end"
                >
                    <div className="grid gap-1">
                        <Label htmlFor={`milestone-name-${milestone.key}`}>
                            Step {index + 1}
                        </Label>
                        <Input
                            id={`milestone-name-${milestone.key}`}
                            name={`milestones[${index}][name]`}
                            value={milestone.name}
                            onChange={(event) =>
                                update(milestone.key, 'name', event.target.value)
                            }
                            required
                            className={inputClasses}
                        />
                    </div>
                    <div className="grid gap-1">
                        <Label
                            htmlFor={`milestone-description-${milestone.key}`}
                        >
                            Description
                        </Label>
                        <Input
                            id={`milestone-description-${milestone.key}`}
                            name={`milestones[${index}][description]`}
                            value={milestone.description}
                            onChange={(event) =>
                                update(
                                    milestone.key,
                                    'description',
                                    event.target.value,
                                )
                            }
                            className={inputClasses}
                        />
                    </div>
                    <div className="grid gap-1">
                        <Label
                            htmlFor={`milestone-party-${milestone.key}`}
                        >
                            Responsible
                        </Label>
                        <select
                            id={`milestone-party-${milestone.key}`}
                            name={`milestones[${index}][responsibleParty]`}
                            value={milestone.responsibleParty}
                            onChange={(event) =>
                                update(
                                    milestone.key,
                                    'responsibleParty',
                                    event.target.value,
                                )
                            }
                            className={selectClasses}
                        >
                            {responsibleParties.map((party) => (
                                <option key={party} value={party}>
                                    {partyLabels[party] ?? party}
                                </option>
                            ))}
                        </select>
                    </div>
                    <Button
                        type="button"
                        size="icon"
                        variant="ghost"
                        aria-label={`Remove step ${index + 1}`}
                        disabled={milestones.length === 1}
                        onClick={() =>
                            onChange(
                                milestones.filter(
                                    (row) => row.key !== milestone.key,
                                ),
                            )
                        }
                    >
                        <Trash2 aria-hidden="true" />
                    </Button>
                </div>
            ))}

            {error ? (
                <p role="alert" className="text-sm font-medium text-red-600">
                    {error}
                </p>
            ) : null}
        </div>
    );
}
