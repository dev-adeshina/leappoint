import type {
    Provider,
    ServiceCategory,
    ServiceListing,
} from '@/types/marketplace';

/** Fictional prototype records — clearly not live marketplace data. */
export const mockCategories: ServiceCategory[] = [
    {
        id: 'student-visa',
        name: 'Student visa',
        description:
            'Applications, admissions guidance and pre-departure support.',
    },
    {
        id: 'work-visa',
        name: 'Work visa',
        description: 'Employer-sponsored and independent work routes.',
    },
    {
        id: 'tourist-visa',
        name: 'Tourist visa',
        description: 'Visitor applications and travel planning assistance.',
    },
    {
        id: 'business-visa',
        name: 'Business visa',
        description: 'Business visitor and entrepreneur routes.',
    },
    {
        id: 'travel-services',
        name: 'Travel services',
        description: 'Itineraries, bookings and on-trip support.',
    },
];

export const mockProviders: Provider[] = [
    {
        id: 'meridian',
        name: 'Meridian Study Advisors',
        type: 'consultant',
        typeLabel: 'Consultant',
        description:
            'Independent education consultancy helping students choose programmes and prepare applications end to end.',
        location: 'London, United Kingdom',
        destinations: ['United Kingdom', 'Canada', 'Australia'],
        languages: ['English', 'French'],
        hours: 'Mon–Fri, 9:00–17:30',
        consultationFromMinutes: 30,
    },
    {
        id: 'northbridge',
        name: 'NorthBridge Travel & Visas',
        type: 'travel_agent',
        typeLabel: 'Travel agent',
        description:
            'Travel agency covering visitor visas, family travel and complete trip planning for leisure and business travellers.',
        location: 'Manchester, United Kingdom',
        destinations: ['United States', 'Schengen area', 'UAE'],
        languages: ['English', 'Urdu'],
        hours: 'Mon–Sat, 9:00–18:00',
        consultationFromMinutes: 30,
    },
    {
        id: 'atlas',
        name: 'Atlas Tourism Consultants',
        type: 'tourism_agency',
        typeLabel: 'Tourism agency',
        description:
            'Tourism consultancy focused on seasonal work, cultural exchange and group travel arrangements.',
        location: 'Edinburgh, United Kingdom',
        destinations: ['United Kingdom', 'New Zealand', 'Ireland'],
        languages: ['English', 'Polish'],
        hours: 'Mon–Fri, 10:00–16:00',
        consultationFromMinutes: 45,
    },
];

export const mockServices: ServiceListing[] = [
    {
        id: 'student-uk-full',
        providerId: 'meridian',
        providerName: 'Meridian Study Advisors',
        providerTypeLabel: 'Consultant',
        category: 'Student visa',
        name: 'UK student visa — full application support',
        shortDescription:
            'Programme shortlist, university application checks, and guided preparation of your UK student visa application.',
        deliverables: [
            'Course and institution shortlist review',
            'Document checklist tailored to your case',
            'Application form review before submission',
            'Interview preparation session',
        ],
        destinations: ['United Kingdom'],
        languages: ['English', 'French'],
        pricingMethod: 'both',
        price: 850,
        currency: 'GBP',
        estimatedDuration: '6–10 weeks (estimate)',
        prerequisites: [
            'Confirmed or anticipated offer from a licensed institution',
            'Valid passport',
        ],
        terms: 'Fixed fee quoted before work begins. Rescheduling of appointments is free up to 24 hours before.',
    },
    {
        id: 'student-ca-advice',
        providerId: 'meridian',
        providerName: 'Meridian Study Advisors',
        providerTypeLabel: 'Consultant',
        category: 'Student visa',
        name: 'Canada study permit — advice package',
        shortDescription:
            'Assessment of your study plan, proof-of-funds requirements and study permit application readiness.',
        deliverables: [
            'Eligibility and readiness assessment',
            'Proof-of-funds guidance',
            'Study plan outline and review',
        ],
        destinations: ['Canada'],
        languages: ['English', 'French'],
        pricingMethod: 'fixed',
        price: 450,
        currency: 'GBP',
        estimatedDuration: '3–5 weeks (estimate)',
        prerequisites: ['Letter of acceptance', 'Academic transcripts'],
        terms: 'Fixed fee. No outcome is guaranteed — the decision rests with the authorities.',
    },
    {
        id: 'tourist-us',
        providerId: 'northbridge',
        providerName: 'NorthBridge Travel & Visas',
        providerTypeLabel: 'Travel agent',
        category: 'Tourist visa',
        name: 'US visitor visa application assistance',
        shortDescription:
            'We prepare and review your visitor visa application and help you get ready for the embassy interview.',
        deliverables: [
            'Application form completion support',
            'Supporting documents checklist',
            'Interview preparation',
        ],
        destinations: ['United States'],
        languages: ['English', 'Urdu'],
        pricingMethod: 'fixed',
        price: 295,
        currency: 'GBP',
        estimatedDuration: '2–4 weeks (estimate)',
        prerequisites: ['Valid passport', 'Travel history details'],
        terms: 'Embassy fees are paid separately at cost. Refund policy shown before payment.',
    },
    {
        id: 'tourist-schengen',
        providerId: 'northbridge',
        providerName: 'NorthBridge Travel & Visas',
        providerTypeLabel: 'Travel agent',
        category: 'Tourist visa',
        name: 'Schengen tourist visa — trip documents',
        shortDescription:
            'Complete document pack for a Schengen tourist visa: itinerary, insurance guidance and application review.',
        deliverables: [
            'Day-by-day itinerary',
            'Accommodation and insurance guidance',
            'Application review',
        ],
        destinations: ['Schengen area'],
        languages: ['English', 'Urdu'],
        pricingMethod: 'quote',
        price: null,
        currency: 'GBP',
        estimatedDuration: '2–3 weeks (estimate)',
        prerequisites: ['Travel dates', 'Passport'],
        terms: 'Priced by quote after an initial inquiry, confirmed before any payment.',
    },
    {
        id: 'seasonal-uk',
        providerId: 'atlas',
        providerName: 'Atlas Tourism Consultants',
        providerTypeLabel: 'Tourism agency',
        category: 'Work visa',
        name: 'UK seasonal worker route — employer matching',
        shortDescription:
            'Matching workers with approved seasonal employers and guiding the visa application after a licence sponsor is confirmed.',
        deliverables: [
            'Employer matching where places are available',
            'Certificate of sponsorship checks',
            'Visa application guidance',
        ],
        destinations: ['United Kingdom'],
        languages: ['English', 'Polish'],
        pricingMethod: 'quote',
        price: null,
        currency: 'GBP',
        estimatedDuration: '8–12 weeks (estimate)',
        prerequisites: [
            'Right to work in the UK after approval',
            'Relevant experience',
        ],
        terms: 'Quote before commitment. Places depend on employer availability.',
    },
    {
        id: 'trip-planning',
        providerId: 'northbridge',
        providerName: 'NorthBridge Travel & Visas',
        providerTypeLabel: 'Travel agent',
        category: 'Travel services',
        name: 'Family trip planning and bookings',
        shortDescription:
            'We build the itinerary and can book flights and hotels on your behalf using the platform booking tools.',
        deliverables: [
            'Tailored itinerary',
            'Flight and hotel options compared',
            'Booking confirmations shared in your account',
        ],
        destinations: ['Worldwide'],
        languages: ['English', 'Urdu'],
        pricingMethod: 'both',
        price: 120,
        currency: 'GBP',
        estimatedDuration: '1–2 weeks (estimate)',
        prerequisites: ['Destination preferences', 'Travel dates'],
        terms: 'Planning fee from the stated price; supplier booking terms apply to the travel itself.',
    },
];

export const getProviderById = (id: string): Provider | undefined =>
    mockProviders.find((provider) => provider.id === id);

export const getServicesByProviderId = (providerId: string): ServiceListing[] =>
    mockServices.filter((service) => service.providerId === providerId);
