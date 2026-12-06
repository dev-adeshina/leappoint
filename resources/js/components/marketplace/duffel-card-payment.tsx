import {
    DuffelCardForm,
    createThreeDSecureSession,
    useDuffelCardFormActions,
} from '@duffel/components';
import type { CreateCardForTemporaryUseData } from '@duffel/components';
import { forwardRef, useImperativeHandle, useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';

export interface DuffelCardPaymentHandle {
    pay: () => void;
}

/**
 * Duffel Cards capture + 3DS authentication. Card details are entered
 * into Duffel's PCI-compliant iframe and never touch our servers;
 * on success the parent receives the ready 3DS session id (plus the
 * card's brand/last-4 for display) via `onSessionReady`.
 */
export const DuffelCardPayment = forwardRef<
    DuffelCardPaymentHandle,
    {
        componentClientKey: string;
        resourceId: string;
        onSessionReady: (
            sessionId: string,
            cardLast4Digits: string,
            cardBrand: string,
        ) => void;
        onBusyChange?: (busy: boolean) => void;
    }
>(function DuffelCardPayment(
    { componentClientKey, resourceId, onSessionReady, onBusyChange },
    ref,
) {
    const { ref: cardFormRef, createCardForTemporaryUse } =
        useDuffelCardFormActions();
    const [cardError, setCardError] = useState<string | null>(null);

    const setBusy = (busy: boolean) => onBusyChange?.(busy);

    useImperativeHandle(ref, () => ({
        pay: () => {
            setCardError(null);
            setBusy(true);
            createCardForTemporaryUse();
        },
    }));

    const handleCardCreated = async (data: CreateCardForTemporaryUseData) => {
        try {
            const session = await createThreeDSecureSession(
                componentClientKey,
                data.id,
                resourceId,
                [],
                true,
            );

            if (session.status === 'ready_for_payment') {
                onSessionReady(session.id, data.last_4_digits, data.brand);
            } else {
                setCardError(
                    'Card authentication did not complete. Please try again, or use a different card.',
                );
                setBusy(false);
            }
        } catch {
            setCardError(
                'Card authentication failed. Please try again, or use a different card.',
            );
            setBusy(false);
        }
    };

    return (
        <Card className="py-0">
            <CardHeader className="px-5 pt-5 pb-2">
                <CardTitle className="text-base">Payment card</CardTitle>
            </CardHeader>
            <CardContent className="flex flex-col gap-3 px-5 pb-5">
                <DuffelCardForm
                    ref={cardFormRef}
                    clientKey={componentClientKey}
                    intent="to-create-card-for-temporary-use"
                    onCreateCardForTemporaryUseSuccess={handleCardCreated}
                    onCreateCardForTemporaryUseFailure={() => {
                        setCardError(
                            'Your card could not be captured. Please check the details and try again.',
                        );
                        setBusy(false);
                    }}
                />
                {cardError ? (
                    <p
                        role="alert"
                        className="text-sm font-medium text-red-600"
                    >
                        {cardError}
                    </p>
                ) : null}
                <p className="text-xs text-pretty text-muted-foreground">
                    Card details are entered into Duffel's secure form and never
                    reach our servers. You may be asked to verify the payment
                    with your bank (3-D Secure).
                </p>
            </CardContent>
        </Card>
    );
});
