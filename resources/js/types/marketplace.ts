/**
 * Marketplace domain types for the Phase 1 UI prototype.
 *
 * Shapes mirror the SDD proposed schema (docs/SDD/travel-sdd.md §5) so
 * mock records can be swapped for server props without page rewrites.
 * Currencies are per-record (multi-currency; NGN default via payments config).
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
    attachments?: AttachmentSummary[];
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
    meetingDetails?: string | null;
    paymentId?: string | null;
    paymentStatus?: string | null;
    canReview?: boolean;
    review?: Review | null;
}

export type ReviewStatus = 'pending' | 'published' | 'rejected';

export interface Review {
    id: string;
    authorName: string;
    providerName: string;
    providerId: string;
    rating: number;
    content: string;
    status: ReviewStatus;
    providerResponse: string | null;
    respondedAtLabel: string | null;
    createdAtLabel: string;
    reviewableLabel: string;
    isVerified: boolean;
}

export interface ReviewSummary {
    count: number;
    average: number | null;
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

export interface AttachmentSummary {
    id: string;
    name: string;
    mimeType: string;
    sizeLabel: string;
    isImage: boolean;
    downloadUrl: string;
    inlineUrl: string | null;
}

export interface Message {
    id: string;
    senderName: string;
    senderRole: 'customer' | 'provider' | 'system';
    body: string;
    attachments?: AttachmentSummary[];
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

// --- Duffel flight results (normalised server-side, see FlightGateway) ---

/**
 * A searchable airport/city suggestion. `code` (3-letter IATA) is the
 * submitted value; `label` is displayed as
 * "City, Country - Airport Name (CODE)".
 */
export interface FlightPlace {
    type: string;
    code: string;
    name: string;
    city: string | null;
    country: string | null;
    country_code: string | null;
    label: string;
}

export interface FlightSegment {
    id: string | null;
    origin_code: string | null;
    origin_name: string | null;
    destination_code: string | null;
    destination_name: string | null;
    departing_at: string | null;
    arriving_at: string | null;
    duration_label: string | null;
    flight_number: string;
    carrier_name: string | null;
}

export interface FlightSlice {
    origin_code: string | null;
    origin_name: string | null;
    destination_code: string | null;
    destination_name: string | null;
    duration_label: string | null;
    departing_at: string | null;
    arriving_at: string | null;
    stops: number;
    segments: FlightSegment[];
}

export interface FlightOfferResult {
    id: string;
    owner_name: string | null;
    total_amount: string | null;
    total_currency: string | null;
    expires_at: string | null;
    passengers: {
        id: string | null;
        type: string | null;
        cabin_class?: string | null;
    }[];
    slices: FlightSlice[];
}

export interface StayAccommodation {
    id: string | null;
    name: string | null;
    description: string | null;
    rating: number | string | null;
    address: string;
    amenities: string[];
    images: string[];
}

export interface StaySearchResultItem {
    id: string;
    accommodation: StayAccommodation;
    cheapest_rate: {
        id: string | null;
        total_amount: string | null;
        total_currency: string | null;
    } | null;
}

export interface StayRate {
    id: string;
    total_amount: string | null;
    total_currency: string | null;
    board_type: string | null;
    refundable: boolean;
    cancellation_timeline: {
        deadline: string | null;
        description: string | null;
    }[];
}

export interface StayRoom {
    id: string;
    name: string | null;
    beds: unknown;
    rates: StayRate[];
}

export interface StayQuote {
    id: string;
    total_amount: string | null;
    total_currency: string | null;
    expires_at: string | null;
    check_in_date: string | null;
    check_out_date: string | null;
    accommodation: StayAccommodation | null;
    rate: StayRate | null;
}

export interface HotelBookingSummary {
    id: string;
    reference: string;
    duffelBookingId: string | null;
    status: string;
    accommodationName: string;
    accommodation: StayAccommodation | null;
    rate: StayRate | null;
    checkInDate: string | null;
    checkOutDate: string | null;
    roomsCount: number;
    guestsCount: number;
    guestNames: string[];
    specialRequests: string | null;
    keyCollection: unknown;
    totalAmount: string | null;
    totalCurrency: string | null;
    refundAmount: string | null;
    refundCurrency: string | null;
    cardBrand: string | null;
    cardLast4Digits: string | null;
    providerName: string | null;
    customerName: string | null;
    bookedByName: string | null;
    failureReason: string | null;
    createdAtLabel: string;
    confirmedAtLabel: string | null;
    cancelledAtLabel: string | null;
}

export interface FlightBookingSummary {
    id: string;
    reference: string;
    duffelOrderId: string | null;
    duffelBookingReference: string | null;
    cardBrand: string | null;
    cardLast4Digits: string | null;
    status: string;
    origin: string;
    destination: string;
    departureDate: string | null;
    returnDate: string | null;
    passengersCount: number;
    cabinClass: string | null;
    totalAmount: string | null;
    totalCurrency: string | null;
    refundAmount: string | null;
    refundCurrency: string | null;
    cancelledAtLabel: string | null;
    providerName: string | null;
    customerName: string | null;
    bookedByName: string | null;
    slices: FlightSlice[];
    passengerNames: string[];
    failureReason: string | null;
    createdAtLabel: string;
    confirmedAtLabel: string | null;
}

export const formatMoney = (amount: number, currency: string): string =>
    `${new Intl.NumberFormat('en-GB', {
        style: 'currency',
        currency,
        maximumFractionDigits: amount % 1 === 0 ? 0 : 2,
    }).format(amount)}`;
