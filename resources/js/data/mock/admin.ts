import type {
    AppNotification,
    AuditEvent,
    FlightOffer,
    ProviderApplication,
    SupportCase,
} from '@/types/marketplace';

export const mockProviderApplications: ProviderApplication[] = [
    {
        id: 'app-1',
        businessName: 'Meridian Study Advisors',
        providerTypeLabel: 'Consultant',
        contactName: 'Elena Morris',
        email: 'hello@meridian.example',
        location: 'London, United Kingdom',
        servicesSummary: 'UK, Canada and Australia student visa support.',
        submittedAtLabel: '3 Dec 2026',
        status: 'pending',
    },
    {
        id: 'app-2',
        businessName: 'NorthBridge Travel & Visas',
        providerTypeLabel: 'Travel agent',
        contactName: 'Imran Sheikh',
        email: 'team@northbridge.example',
        location: 'Manchester, United Kingdom',
        servicesSummary: 'Visitor visas and family trip planning.',
        submittedAtLabel: '4 Dec 2026',
        status: 'pending',
    },
    {
        id: 'app-3',
        businessName: 'Blue Harbor Tours',
        providerTypeLabel: 'Tourism agency',
        contactName: 'Sofia Lindqvist',
        email: 'sofia@blueharbor.example',
        location: 'Glasgow, United Kingdom',
        servicesSummary: 'Group tours and visitor itineraries.',
        submittedAtLabel: '28 Nov 2026',
        status: 'info_requested',
    },
    {
        id: 'app-4',
        businessName: 'Atlas Tourism Consultants',
        providerTypeLabel: 'Tourism agency',
        contactName: 'Kasia Zielinska',
        email: 'kasia@atlas.example',
        location: 'Edinburgh, United Kingdom',
        servicesSummary: 'Seasonal work and cultural exchange routes.',
        submittedAtLabel: '20 Nov 2026',
        status: 'approved',
    },
    {
        id: 'app-5',
        businessName: 'QuickVisa Express',
        providerTypeLabel: 'Consultant',
        contactName: 'Name withheld in prototype',
        email: 'contact@quickvisa.example',
        location: 'Unknown',
        servicesSummary:
            'Claims guaranteed visa outcomes — not permitted copy.',
        submittedAtLabel: '18 Nov 2026',
        status: 'rejected',
    },
];

export const mockSupportCases: SupportCase[] = [
    {
        id: 'support-1',
        subject: 'Customer reports a message was not received',
        openedByName: 'Amara Okafor',
        relatedLabel: 'Order LP-2026-1001',
        status: 'open',
        createdAtLabel: '5 Dec 2026',
    },
    {
        id: 'support-2',
        subject: 'Provider asks to update business hours',
        openedByName: 'Elena Morris',
        relatedLabel: 'Provider profile · Meridian',
        status: 'in_progress',
        createdAtLabel: '4 Dec 2026',
    },
    {
        id: 'support-3',
        subject: 'Appointment reschedule request unclear',
        openedByName: 'Priya Shah',
        relatedLabel: 'Appointment · 3 Dec',
        status: 'resolved',
        createdAtLabel: '3 Dec 2026',
    },
];

export const mockAuditEvents: AuditEvent[] = [
    {
        id: 'audit-1',
        actorName: 'Support agent (demo)',
        action: 'Approved provider application',
        subjectLabel: 'Atlas Tourism Consultants',
        createdAtLabel: '4 Dec 2026, 15:02',
    },
    {
        id: 'audit-2',
        actorName: 'System',
        action: 'Order status changed to “Waiting for your information”',
        subjectLabel: 'LP-2026-1001',
        createdAtLabel: '5 Dec 2026, 09:12',
    },
    {
        id: 'audit-3',
        actorName: 'Provider owner (demo)',
        action: 'Updated milestone “Admission letter received”',
        subjectLabel: 'LP-2026-1001',
        createdAtLabel: '2 Dec 2026, 10:05',
    },
];

export const mockNotifications: AppNotification[] = [
    {
        id: 'notif-1',
        title: 'Information requested on your case',
        description:
            'Meridian Study Advisors asked for sponsor bank statements on order LP-2026-1001.',
        createdAtLabel: 'Today, 09:12',
        isRead: false,
    },
    {
        id: 'notif-2',
        title: 'Appointment confirmed',
        description:
            'Student visa strategy consultation — Tue 9 Dec 2026, 10:00 (Europe/London).',
        createdAtLabel: 'Yesterday, 16:40',
        isRead: false,
    },
    {
        id: 'notif-3',
        title: 'New message',
        description: 'Atlas Tourism Consultants replied to your inquiry.',
        createdAtLabel: '3 Dec, 11:15',
        isRead: true,
    },
];

/** Prototype flight offers — clearly sample data, not live inventory (spec §14.4). */
export const mockFlightOffers: FlightOffer[] = [
    {
        id: 'flight-1',
        airline: 'Example Air',
        routeLabel: 'London (LHR) → New York (JFK)',
        fromCode: 'LHR',
        fromCity: 'London',
        departTimeLabel: '08:40 · 12 Dec',
        toCode: 'JFK',
        toCity: 'New York',
        arriveTimeLabel: '11:55 · 12 Dec',
        departsLabel: '12 Dec 2026, 08:40',
        arrivesLabel: '12 Dec 2026, 11:55',
        durationLabel: '8h 15m',
        stopsLabel: 'Non-stop',
        totalPrice: 642,
        currency: 'GBP',
        restrictions: 'Checked baggage included · fare rules from provider',
        bookingStatus: 'available',
    },
    {
        id: 'flight-2',
        airline: 'Example Air',
        routeLabel: 'London (LHR) → New York (JFK)',
        fromCode: 'LHR',
        fromCity: 'London',
        departTimeLabel: '13:20 · 12 Dec',
        toCode: 'JFK',
        toCity: 'New York',
        arriveTimeLabel: '18:05 · 12 Dec',
        departsLabel: '12 Dec 2026, 13:20',
        arrivesLabel: '12 Dec 2026, 18:05',
        durationLabel: '8h 45m',
        stopsLabel: '1 stop',
        totalPrice: 488,
        currency: 'GBP',
        restrictions: 'Cabin baggage only · refund rules from provider',
        bookingStatus: 'available',
    },
];
