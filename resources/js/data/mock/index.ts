export * from './admin';
export * from './admin-workspace';
export * from './appointments';
export * from './conversations';
export * from './inquiries';
export * from './orders';
export * from './providers';
export * from './workspace';

/** Current signed-in persona per workspace for the open prototype demo. */
export const mockCurrentUser = {
    customer: { name: 'Amara Okafor', roleLabel: 'Customer' },
    provider: { name: 'Elena Morris', roleLabel: 'Provider owner · Meridian' },
    admin: { name: 'Support agent', roleLabel: 'Platform admin (demo)' },
} as const;
