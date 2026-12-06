import { router } from '@inertiajs/react';
import { useState } from 'react';
import { ConfirmDialog } from '@/components/marketplace/confirm-dialog';
import { Button } from '@/components/ui/button';
import type { FlightBookingSummary } from '@/types/marketplace';

/**
 * Cancel / refresh controls for a booking detail page. Cancellation
 * asks Duffel for a refund quote and confirms it there; the refund
 * amount shown afterwards is whatever the airline returns.
 */
export function FlightBookingActions({
    booking,
    cancelUrl,
    syncUrl,
}: {
    booking: FlightBookingSummary;
    cancelUrl: string;
    syncUrl: string;
}) {
    const [confirmingCancel, setConfirmingCancel] = useState(false);
    const [processing, setProcessing] = useState(false);

    const canCancel = booking.status === 'confirmed';
    const canRefresh =
        booking.status === 'confirmed' || booking.status === 'pending';

    if (!canCancel && !canRefresh) {
        return null;
    }

    const post = (url: string) =>
        router.post(
            url,
            {},
            {
                preserveScroll: true,
                onStart: () => setProcessing(true),
                onFinish: () => setProcessing(false),
            },
        );

    return (
        <div className="flex flex-wrap gap-2 border-t pt-4">
            {canRefresh ? (
                <Button
                    type="button"
                    variant="outline"
                    disabled={processing}
                    onClick={() => post(syncUrl)}
                >
                    Refresh status
                </Button>
            ) : null}
            {canCancel ? (
                <>
                    <Button
                        type="button"
                        variant="destructive"
                        disabled={processing}
                        onClick={() => setConfirmingCancel(true)}
                    >
                        Cancel booking
                    </Button>
                    <ConfirmDialog
                        open={confirmingCancel}
                        onOpenChange={setConfirmingCancel}
                        title="Cancel this booking?"
                        description="The airline will be asked to cancel and refund according to the fare rules. The refund amount is confirmed by the airline and may be less than the total paid."
                        confirmLabel="Cancel booking"
                        destructive
                        onConfirm={() => {
                            setConfirmingCancel(false);
                            post(cancelUrl);
                        }}
                    />
                </>
            ) : null}
        </div>
    );
}
