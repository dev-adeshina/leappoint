import type { ProviderClient, ProviderMember } from '@/types/marketplace';

/** Fictional prototype records for the provider workspace. */
export const mockClients: ProviderClient[] = [
    {
        id: 'client-amara',
        name: 'Amara Okafor',
        email: 'amara@example.com',
        phone: '+44 7000 000001',
        location: 'Lagos (relocating to London)',
        ordersCount: 3,
        bookingsCount: 0,
        notes: 'September intake. Prefers in-app messages; uploads documents in the evening (GMT+1).',
    },
    {
        id: 'client-priya',
        name: 'Priya Shah',
        email: 'priya@example.com',
        phone: '+44 7000 000002',
        location: 'Leeds, United Kingdom',
        ordersCount: 1,
        bookingsCount: 1,
        notes: 'Visitor visa readiness reviewed. Rescheduling requested once — check consultation terms.',
    },
    {
        id: 'client-tomasz',
        name: 'Tomasz Nowak',
        email: 'tomasz@example.com',
        phone: '+48 600 000 003',
        location: 'Kraków, Poland',
        ordersCount: 1,
        bookingsCount: 0,
        notes: 'Seasonal work route via a partner agency — this record is shown for the assisted-booking demo.',
    },
];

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
