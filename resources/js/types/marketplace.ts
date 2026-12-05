/**
 * Marketplace domain types for the Phase 1 UI prototype.
 *
 * Shapes mirror the SDD proposed schema (docs/SDD/travel-sdd.md §5) so
 * mock records can be swapped for server props without page rewrites.
 * Placeholder currency is GBP until the launch market is decided (PRD §12).
 */

export type ProviderType = 'consultant' | 'travel_agent' | 'tourism_agency';

export interface Provider {
    id: string;
    name: string;
    type: ProviderType;
    typeLabel: string;
    description: string;
    location: string;
    destinations: string[];
    languages: string[];
    hours: string;
    consultationFromMinutes: number;
}

export type PricingMethod = 'fixed' | 'quote' | 'both';

export interface ServiceCategory {
    id: string;
    name: string;
    description: string;
}

export interface ServiceListing {
    id: string;
    providerId: string;
    providerName: string;
    providerTypeLabel: string;
    providerLocation?: string;
    category: string;
    name: string;
    shortDescription: string;
    deliverables: string[];
    destinations: string[];
    languages: string[];
    pricingMethod: PricingMethod;
    price: number | null;
    currency: string;
    estimatedDuration: string;
    prerequisites: string[];
    terms: string;
    status?: string;
}

export type OrderStatus =
    | 'new_inquiry'
    | 'awaiting_provider'
    | 'quote_sent'
    | 'awaiting_payment'
    | 'in_progress'
    | 'waiting_for_customer'
    | 'waiting_external'
    | 'completed'
    | 'cancelled'
    | 'disputed';

export type MilestoneState =
    | 'not_started'
    | 'in_progress'
    | 'waiting_for_you'
    | 'waiting_external'
    | 'completed'
    | 'skipped'
    | 'blocked';

export interface CaseMilestone {
    id: string;
    name: string;
    description: string;
    sequence: number;
    state: MilestoneState;
    responsibleParty: string;
    /** Internal milestones/notes must never render in customer views. */
    visibility: 'customer' | 'internal';
    customerActionRequired?: string;
    dueEstimate?: string;
    updatedAt: string;
    updatedBy: string;
}

export interface ServiceOrder {
    id: string;
    orderNumber: string;
    customerName: string;
    providerName: string;
    providerId: string;
    serviceName: string;
    status: OrderStatus;
    amount: number | null;
    currency: string;
    createdAt: string;
    paymentId?: string | null;
    paymentStatus?: string | null;
    milestones: CaseMilestone[];
}

export type AppointmentStatus =
    | 'awaiting_payment'
    | 'requested'
    | 'confirmed'
    | 'rescheduling_requested'
    | 'completed'
    | 'cancelled'
    | 'no_show';

export type MeetingFormat = 'online' | 'phone' | 'in_person';

export interface ConsultationType {
    id: string;
    providerId: string;
    providerName: string;
    title: string;
    description: string;
    isFree: boolean;
    durationMinutes: number;
    price: number | null;
    currency: string;
    format: MeetingFormat;
    timezone: string;
}

export interface Appointment {
    id: string;
    providerName: string;
    customerName: string;
    consultationTitle: string;
    startsAtLabel: string;
    durationMinutes: number;
    format: MeetingFormat;
    timezone: string;
    status: AppointmentStatus;
    paymentId?: string | null;
    paymentStatus?: string | null;
}

export type InquiryStatus =
    | 'new_inquiry'
    | 'awaiting_provider'
    | 'quote_sent'
    | 'converted_to_order'
    | 'cancelled';

export interface Inquiry {
    id: string;
    reference: string;
    serviceId: string;
    serviceName: string;
    providerName: string;
    customerName: string;
    subject: string;
    message: string;
    status: InquiryStatus;
    createdAtLabel: string;
}

export type QuoteStatus = 'sent' | 'accepted' | 'declined' | 'expired';

export interface Quote {
    id: string;
    inquiryId: string;
    amount: number;
    currency: string;
    terms: string;
    status: QuoteStatus;
    expiresAtLabel?: string | null;
}

export interface ProviderClient {
    id: string;
    name: string;
    email: string;
    phone: string;
    location: string;
    ordersCount: number;
    bookingsCount: number;
    notes: string;
}

export type ProviderMemberRole = 'owner' | 'case_manager' | 'advisor';

export interface ProviderMember {
    id: string;
    name: string;
    email: string;
    role: ProviderMemberRole;
    status: 'active' | 'invited';
}

export interface ConsultationSlot {
    id: string;
    consultationTypeId: string;
    startsAtLabel: string;
    startsAtTimeLabel: string;
    isAvailable: boolean;
}

export interface Message {
    id: string;
    senderName: string;
    senderRole: 'customer' | 'provider' | 'system';
    body: string;
    sentAtLabel: string;
}

export interface Conversation {
    id: string;
    contextType: 'inquiry' | 'service_order' | 'appointment' | 'booking';
    contextLabel: string;
    otherPartyName: string;
    preview: string;
    updatedAtLabel: string;
    unreadCount: number;
    messages?: Message[];
}

export type ProviderApplicationStatus =
    | 'pending'
    | 'approved'
    | 'rejected'
    | 'info_requested';

export interface ProviderApplication {
    id: string;
    businessName: string;
    providerTypeLabel: string;
    contactName: string;
    email: string;
    location: string;
    servicesSummary: string;
    submittedAtLabel: string;
    status: ProviderApplicationStatus;
}

export interface SupportCase {
    id: string;
    subject: string;
    openedByName: string;
    relatedLabel: string;
    status: 'open' | 'in_progress' | 'resolved';
    createdAtLabel: string;
}

export interface AuditEvent {
    id: string;
    actorName: string;
    action: string;
    subjectLabel: string;
    createdAtLabel: string;
}

export interface AppNotification {
    id: string;
    title: string;
    description: string;
    createdAtLabel: string;
    isRead: boolean;
}

export type AdminUserRole =
    | 'customer'
    | 'provider_owner'
    | 'provider_team'
    | 'admin';

export interface AdminUser {
    id: string;
    name: string;
    email: string;
    role: AdminUserRole;
    roleLabel: string;
    status: 'active' | 'invited' | 'suspended';
    joinedAtLabel: string;
}

export type PaymentStatus = 'paid' | 'awaiting_payment' | 'failed' | 'refunded';

export interface AdminPayment {
    id: string;
    reference: string;
    payerName: string;
    payableLabel: string;
    amount: number;
    currency: string;
    status: PaymentStatus;
    gatewayLabel: string;
    createdAtLabel: string;
}

export interface WorkflowTemplate {
    id: string;
    name: string;
    category: string;
    steps: string[];
}

export interface FlightOffer {
    id: string;
    airline: string;
    routeLabel: string;
    fromCode: string;
    fromCity: string;
    departTimeLabel: string;
    toCode: string;
    toCity: string;
    arriveTimeLabel: string;
    departsLabel: string;
    arrivesLabel: string;
    durationLabel: string;
    stopsLabel: 'Non-stop' | '1 stop';
    totalPrice: number;
    currency: string;
    restrictions: string;
    bookingStatus: 'available' | 'pending' | 'confirmed' | 'failed';
}

export const formatMoney = (amount: number, currency: string): string =>
    `${new Intl.NumberFormat('en-GB', {
        style: 'currency',
        currency,
        maximumFractionDigits: amount % 1 === 0 ? 0 : 2,
    }).format(amount)}`;
