import {
    SupportThread,
    type SupportThreadCase,
} from '@/components/marketplace/support-thread';

export default function ProviderSupportThread({
    supportCase,
}: {
    supportCase: SupportThreadCase;
}) {
    return <SupportThread supportCase={supportCase} baseUrl="/provider" />;
}
