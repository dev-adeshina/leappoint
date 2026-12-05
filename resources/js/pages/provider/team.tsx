import { Head } from '@inertiajs/react';
import { Info, UserPlus } from 'lucide-react';
import { useState } from 'react';
import type { FormEvent } from 'react';
import { PageHeader } from '@/components/marketplace/page-header';
import { StatusBadge } from '@/components/marketplace/status-badge';
import { Avatar, AvatarFallback } from '@/components/ui/avatar';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { mockProviderMembers } from '@/data/mock';
import type { ProviderMember, ProviderMemberRole } from '@/types/marketplace';

const roleLabels: Record<ProviderMemberRole, string> = {
    owner: 'Owner',
    case_manager: 'Case manager',
    advisor: 'Advisor',
};

function initials(name: string): string {
    return name
        .split(' ')
        .map((part) => part[0])
        .slice(0, 2)
        .join('')
        .toUpperCase();
}

function formString(data: FormData, key: string): string {
    const value = data.get(key);

    return typeof value === 'string' ? value.trim() : '';
}

export default function ProviderTeam() {
    const [members, setMembers] =
        useState<ProviderMember[]>(mockProviderMembers);
    const [invited, setInvited] = useState(false);

    const handleInvite = (event: FormEvent<HTMLFormElement>) => {
        event.preventDefault();
        const data = new FormData(event.currentTarget);
        const email = formString(data, 'email');
        const role = formString(data, 'role') as ProviderMemberRole;

        if (!email) {
            return;
        }

        setMembers((current) => [
            ...current,
            {
                id: `member-local-${Date.now()}`,
                name: email.split('@')[0] ?? 'Invited member',
                email,
                role: role || 'advisor',
                status: 'invited',
            },
        ]);
        setInvited(true);
        event.currentTarget.reset();
    };

    const changeRole = (id: string, role: ProviderMemberRole) => {
        setMembers((current) =>
            current.map((member) =>
                member.id === id ? { ...member, role } : member,
            ),
        );
    };

    return (
        <>
            <Head title="Team & access" />
            <div className="flex flex-col gap-6">
                <PageHeader
                    title="Team & access"
                    description="People who work inside your provider account, with the access you assign them."
                />

                <p className="light-panel flex items-start gap-2 rounded-xl border bg-[#FBFAF6] px-4 py-3 text-sm text-pretty">
                    <Info
                        aria-hidden="true"
                        className="mt-0.5 size-4 shrink-0"
                    />
                    The exact permission matrix (what each role may view or
                    change) is an open product decision. This prototype shows
                    neutral roles — Owner, Case manager, Advisor — without
                    inventing fine-grained permissions.
                </p>

                <div className="grid items-start gap-6 lg:grid-cols-[1.618fr_1fr]">
                    <Card className="py-0">
                        <CardHeader className="px-5 pt-5 pb-2">
                            <CardTitle className="text-base">
                                Team members
                            </CardTitle>
                        </CardHeader>
                        <CardContent className="flex flex-col gap-3 px-5 pb-5">
                            {members.map((member) => (
                                <div
                                    key={member.id}
                                    className="flex flex-wrap items-center gap-3 border-b pb-3 last:border-0 last:pb-0"
                                >
                                    <Avatar className="size-10 shrink-0">
                                        <AvatarFallback className="bg-[#1C1B17] font-semibold text-white">
                                            {initials(member.name)}
                                        </AvatarFallback>
                                    </Avatar>
                                    <div className="min-w-0 flex-1">
                                        <p className="font-medium text-pretty">
                                            {member.name}
                                            {member.role === 'owner' ? (
                                                <span className="text-sm font-normal text-muted-foreground">
                                                    {' '}
                                                    (you)
                                                </span>
                                            ) : null}
                                        </p>
                                        <p className="text-sm text-muted-foreground">
                                            {member.email}
                                        </p>
                                    </div>
                                    <StatusBadge
                                        status={
                                            member.status === 'active'
                                                ? 'approved'
                                                : 'info_requested'
                                        }
                                        label={
                                            member.status === 'active'
                                                ? 'Active'
                                                : 'Invitation sent'
                                        }
                                    />
                                    {member.role === 'owner' ? (
                                        <span className="rounded-lg border px-3 py-1.5 text-sm font-medium">
                                            Owner
                                        </span>
                                    ) : (
                                        <label
                                            className="sr-only"
                                            htmlFor={`role-${member.id}`}
                                        >
                                            Role for {member.name}
                                        </label>
                                    )}
                                    {member.role !== 'owner' ? (
                                        <select
                                            id={`role-${member.id}`}
                                            value={member.role}
                                            onChange={(event) =>
                                                changeRole(
                                                    member.id,
                                                    event.target
                                                        .value as ProviderMemberRole,
                                                )
                                            }
                                            className="h-9 rounded-lg border border-input bg-white px-2 text-sm shadow-sm outline-none focus-visible:ring-[3px] focus-visible:ring-ring"
                                        >
                                            {(
                                                Object.keys(
                                                    roleLabels,
                                                ) as ProviderMemberRole[]
                                            )
                                                .filter(
                                                    (role) => role !== 'owner',
                                                )
                                                .map((role) => (
                                                    <option
                                                        key={role}
                                                        value={role}
                                                    >
                                                        {roleLabels[role]}
                                                    </option>
                                                ))}
                                        </select>
                                    ) : null}
                                </div>
                            ))}
                        </CardContent>
                    </Card>

                    <Card className="py-0 lg:sticky lg:top-24">
                        <CardHeader className="px-5 pt-5 pb-2">
                            <CardTitle className="flex items-center gap-2 text-base">
                                <UserPlus
                                    aria-hidden="true"
                                    className="size-4.5 text-primary"
                                />
                                Invite a team member
                            </CardTitle>
                        </CardHeader>
                        <CardContent className="px-5 pb-6">
                            <form
                                onSubmit={handleInvite}
                                className="flex flex-col gap-4"
                            >
                                <div className="grid gap-2">
                                    <Label htmlFor="invite-email">
                                        Email address
                                    </Label>
                                    <Input
                                        id="invite-email"
                                        name="email"
                                        type="email"
                                        required
                                        placeholder="colleague@yourbusiness.example"
                                        className="h-11 rounded-lg bg-white"
                                    />
                                </div>
                                <div className="grid gap-2">
                                    <Label htmlFor="invite-role">Role</Label>
                                    <select
                                        id="invite-role"
                                        name="role"
                                        className="h-11 w-full rounded-lg border border-input bg-white px-3 text-sm shadow-sm outline-none focus-visible:ring-[3px] focus-visible:ring-ring"
                                        defaultValue="advisor"
                                    >
                                        <option value="case_manager">
                                            Case manager
                                        </option>
                                        <option value="advisor">Advisor</option>
                                    </select>
                                </div>
                                <Button
                                    type="submit"
                                    className="bg-bauhaus-blue text-white shadow-[3px_3px_0_0_var(--ink)] hover:bg-[#173FA8]"
                                >
                                    Send invitation
                                </Button>
                                {invited ? (
                                    <p className="text-sm font-medium text-emerald-700 dark:text-emerald-300">
                                        Invitation noted (prototype) — they will
                                        appear as “Invitation sent” above.
                                    </p>
                                ) : (
                                    <p className="text-xs text-pretty text-muted-foreground">
                                        Prototype: invitations are local to this
                                        session. Live invitations create
                                        accounts with the role you assign.
                                    </p>
                                )}
                            </form>
                        </CardContent>
                    </Card>
                </div>
            </div>
        </>
    );
}
