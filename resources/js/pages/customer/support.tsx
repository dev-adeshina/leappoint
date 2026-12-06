import {
    SupportCenter,
    type SupportCaseRow,
} from '@/components/marketplace/support-center';

export default function CustomerSupport({
    cases,
    relatedConversation,
    relatedReview,
}: {
    cases: SupportCaseRow[];
    relatedConversation: { id: string; label: string } | null;
    relatedReview?: { id: string; label: string } | null;
}) {
    return (
        <SupportCenter
            cases={cases}
            relatedConversation={relatedConversation}
            relatedReview={relatedReview}
            baseUrl="/customer"
        />
    );
}
