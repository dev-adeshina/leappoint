import type { ProviderMember } from '@/types/marketplace';

export const mockProviderMembers: ProviderMember[] = [
    {
        id: 'member-elena',
        name: 'Elena Morris',
        email: 'hello@meridian.example',
        role: 'owner',
        status: 'active',
    },
    {
        id: 'member-james',
        name: 'James Osei',
        email: 'james@meridian.example',
        role: 'case_manager',
        status: 'active',
    },
    {
        id: 'member-claire',
        name: 'Claire Dubois',
        email: 'claire@meridian.example',
        role: 'advisor',
        status: 'invited',
    },
];
