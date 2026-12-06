import {
    SupportThread,
    type SupportThreadCase,
} from '@/components/marketplace/support-thread';

export default function CustomerSupportThread({
    supportCase,
}: {
    supportCase: SupportThreadCase;
}) {
    return <SupportThread supportCase={supportCase} baseUrl="/customer" />;
}
