import type { Inquiry, Quote } from '@/types/marketplace';

/** Fictional prototype inquiries — shapes mirror the SDD inquiries/quotes tables. */
export const mockInquiries: Inquiry[] = [
    {
        id: 'inq-1',
        reference: 'INQ-2026-1042',
        serviceId: 'student-uk-full',
        serviceName: 'UK student visa — full application support',
        providerName: 'Meridian Study Advisors',
        customerName: 'Amara Okafor',
        subject: 'September intake — documents question',
        message:
            'Hello, I have an offer for the September intake. Could you confirm whether my sponsor’s bank statements need to be translated if they are not in English?',
        status: 'awaiting_provider',
        createdAtLabel: '4 Dec 2026',
    },
    {
        id: 'inq-2',
        reference: 'INQ-2026-1038',
        serviceId: 'tourist-us',
        serviceName: 'US visitor visa application assistance',
        providerName: 'NorthBridge Travel & Visas',
        customerName: 'Priya Shah',
        subject: 'Visa refusal history',
        message:
            'I was refused a visitor visa in 2023 but have since travelled to several countries. Can you still help prepare a new application?',
        status: 'quote_sent',
        createdAtLabel: '28 Nov 2026',
    },
    {
        id: 'inq-3',
        reference: 'INQ-2026-1031',
        serviceId: 'seasonal-uk',
        serviceName: 'UK seasonal worker route — employer matching',
        providerName: 'Atlas Tourism Consultants',
        customerName: 'Tomasz Nowak',
        subject: 'Seasonal work availability',
        message:
            'Do you currently have seasonal placements in agriculture for next spring? I have two seasons of experience.',
        status: 'converted_to_order',
        createdAtLabel: '20 Nov 2026',
    },
];

export const mockQuotes: Quote[] = [
    {
        id: 'quote-1',
        inquiryId: 'inq-2',
        amount: 295,
        currency: 'GBP',
        terms: 'Fixed fee for application preparation and interview coaching. Embassy fees paid separately at cost.',
        status: 'sent',
        expiresAtLabel: 'Expires 12 Dec 2026 (estimate)',
    },
    {
        id: 'quote-2',
        inquiryId: 'inq-3',
        amount: 620,
        currency: 'GBP',
        terms: 'Employer matching plus visa guidance. No placement is guaranteed; fee staged per the agreement.',
        status: 'accepted',
    },
];
