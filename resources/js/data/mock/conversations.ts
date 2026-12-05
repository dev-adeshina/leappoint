import type { Conversation } from '@/types/marketplace';

export const mockConversations: Conversation[] = [
    {
        id: 'conv-1',
        contextType: 'service_order',
        contextLabel: 'Order LP-2026-1001 · UK student visa',
        otherPartyName: 'Meridian Study Advisors',
        preview: 'Thank you — I will upload the bank statements this evening.',
        updatedAtLabel: '5 Dec, 14:20',
        unreadCount: 2,
        messages: [
            {
                id: 'msg-1',
                senderName: 'Meridian Study Advisors',
                senderRole: 'provider',
                body: 'Hello Amara, your admission letter has been received and checked. We have marked that milestone complete.',
                sentAtLabel: '2 Dec, 10:05',
            },
            {
                id: 'msg-2',
                senderName: 'Meridian Study Advisors',
                senderRole: 'provider',
                body: 'Next step: could you upload your sponsor’s bank statements covering the last 6 months? This is the “waiting for you” step on your tracker.',
                sentAtLabel: '5 Dec, 09:12',
            },
            {
                id: 'msg-3',
                senderName: 'Amara Okafor',
                senderRole: 'customer',
                body: 'Thank you — I will upload the bank statements this evening.',
                sentAtLabel: '5 Dec, 14:20',
            },
        ],
    },
    {
        id: 'conv-2',
        contextType: 'appointment',
        contextLabel: 'Appointment · 9 Dec, 10:00',
        otherPartyName: 'NorthBridge Travel & Visas',
        preview: 'Your consultation request is in — we will confirm shortly.',
        updatedAtLabel: '4 Dec, 16:40',
        unreadCount: 0,
        messages: [
            {
                id: 'msg-4',
                senderName: 'NorthBridge Travel & Visas',
                senderRole: 'provider',
                body: 'Your consultation request is in — we will confirm shortly. Please bring your passport and any previous visa refusals, if applicable.',
                sentAtLabel: '4 Dec, 16:40',
            },
        ],
    },
    {
        id: 'conv-3',
        contextType: 'inquiry',
        contextLabel: 'Inquiry · Schengen tourist visa',
        otherPartyName: 'Atlas Tourism Consultants',
        preview: 'Could you confirm your travel dates and countries?',
        updatedAtLabel: '3 Dec, 11:15',
        unreadCount: 1,
        messages: [
            {
                id: 'msg-5',
                senderName: 'Atlas Tourism Consultants',
                senderRole: 'provider',
                body: 'Thanks for your inquiry. Could you confirm your travel dates and the countries you plan to visit? With that we can prepare a quote.',
                sentAtLabel: '3 Dec, 11:15',
            },
        ],
    },
];
