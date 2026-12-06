import { Form } from '@inertiajs/react';
import {
    DuffelCardForm,
    createThreeDSecureSession,
    useDuffelCardFormActions,
} from '@duffel/components';
import type { CreateCardForTemporaryUseData } from '@duffel/components';
import { useEffect, useRef, useState } from 'react';
import type { ReactNode } from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import type { FlightOfferResult } from '@/types/marketplace';

const inputClasses =
    'h-11 rounded-lg border-input bg-white px-3 text-sm shadow-sm outline-none placeholder:text-muted-foreground focus-visible:ring-[3px] focus-visible:ring-ring';
const selectClasses =
    'h-11 w-full rounded-lg border border-input bg-white px-3 text-sm shadow-sm outline-none focus-visible:ring-[3px] focus-visible:ring-ring';

const titleOptions = ['mr', 'mrs', 'miss', 'ms', 'dr'];
const titleLabels: Record<string, string> = {
    mr: 'Mr',
    mrs: 'Mrs',
    miss: 'Miss',
    ms: 'Ms',
    dr: 'Dr',
};

function FieldError({ message }: { message?: string }) {
    if (!message) {
        return null;
    }

    return (
        <p role="alert" className="text-sm font-medium text-red-600">
            {message}
        </p>
    );
}

/**
 * Passenger-details form shared by customer-direct and
 * provider-assisted booking. `children` (optionally a function of the
 * form errors) renders extra fields above the passenger cards — the
 * provider flow uses it for the client selector.
 */
export function FlightPassengerForm({
    action,
    offer,
    offerRequestId,
    leadDefaults,
    submitLabel = 'Confirm booking',
    componentClientKey = null,
    children,
}: {
    action: string;
    offer: FlightOfferResult;
    offerRequestId: string | null;
    leadDefaults: {
        givenName: string;
        familyName: string;
        email: string;
    };
    submitLabel?: string;
    /**
     * When present (Duffel card payments), card details are captured by
     * Duffel's PCI-compliant component and authenticated with 3DS before
     * the form submits with the resulting session id.
     */
    componentClientKey?: string | null;
    children?: ReactNode | ((errors: Record<string, string>) => ReactNode);
}) {
    const passengers = offer.passengers.length > 0 ? offer.passengers : [null];
    const cardMode = componentClientKey !== null && componentClientKey !== '';
    const { ref: cardFormRef, createCardForTemporaryUse } =
        useDuffelCardFormActions();
    const [threeDSecureSessionId, setThreeDSecureSessionId] = useState('');
    const [cardLast4Digits, setCardLast4Digits] = useState('');
    const [cardBrand, setCardBrand] = useState('');
    const [cardError, setCardError] = useState<string | null>(null);
    const [cardBusy, setCardBusy] = useState(false);
    const pendingSubmitRef = useRef(false);

    useEffect(() => {
        if (threeDSecureSessionId && pendingSubmitRef.current) {
            pendingSubmitRef.current = false;
            (
                document.getElementById(
                    'flight-passenger-form',
                ) as HTMLFormElement | null
            )?.requestSubmit();
        }
    }, [threeDSecureSessionId]);

    const handleCardCreated = async (data: CreateCardForTemporaryUseData) => {
        setCardLast4Digits(data.last_4_digits);
        setCardBrand(data.brand);

        try {
            const session = await createThreeDSecureSession(
                componentClientKey as string,
                data.id,
                offer.id,
                [],
                true,
            );

            if (session.status === 'ready_for_payment') {
                setThreeDSecureSessionId(session.id);
            } else {
                setCardError(
                    'Card authentication did not complete. Please try again, or use a different card.',
                );
                setCardBusy(false);
            }
        } catch {
            setCardError(
                'Card authentication failed. Please try again, or use a different card.',
            );
            setCardBusy(false);
        }
    };

    const handlePayClick = () => {
        setCardError(null);
        setCardBusy(true);
        pendingSubmitRef.current = true;
        createCardForTemporaryUse();
    };

    return (
        <Form
            id="flight-passenger-form"
            method="post"
            action={action}
            disableWhileProcessing
            className="flex flex-col gap-4"
        >
            {({ processing, errors }) => (
                <>
                    <input
                        type="hidden"
                        name="offerRequestId"
                        value={offerRequestId ?? ''}
                    />
                    <input
                        type="hidden"
                        name="threeDSecureSessionId"
                        value={threeDSecureSessionId}
                        readOnly
                    />
                    <input
                        type="hidden"
                        name="cardLast4Digits"
                        value={cardLast4Digits}
                        readOnly
                    />
                    <input
                        type="hidden"
                        name="cardBrand"
                        value={cardBrand}
                        readOnly
                    />

                    {typeof children === 'function'
                        ? children(errors)
                        : children}

                    {errors.booking ? (
                        <p
                            role="alert"
                            className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm font-medium text-red-700 dark:border-red-900 dark:bg-red-950 dark:text-red-300"
                        >
                            {errors.booking}
                        </p>
                    ) : null}
                    {errors.offer ? (
                        <p
                            role="alert"
                            className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm font-medium text-red-700 dark:border-red-900 dark:bg-red-950 dark:text-red-300"
                        >
                            {errors.offer}
                        </p>
                    ) : null}
                    {errors.passengers ? (
                        <p
                            role="alert"
                            className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm font-medium text-red-700 dark:border-red-900 dark:bg-red-950 dark:text-red-300"
                        >
                            {errors.passengers}
                        </p>
                    ) : null}

                    {passengers.map((passenger, index) => (
                        <Card key={index} className="py-0">
                            <CardHeader className="px-5 pt-5 pb-2">
                                <CardTitle className="text-base">
                                    Passenger {index + 1}
                                    {passenger?.type
                                        ? ` · ${passenger.type}`
                                        : ''}
                                </CardTitle>
                            </CardHeader>
                            <CardContent className="grid gap-4 px-5 pb-5 sm:grid-cols-2">
                                <div className="grid gap-1">
                                    <Label htmlFor={`passenger-${index}-title`}>
                                        Title
                                    </Label>
                                    <select
                                        id={`passenger-${index}-title`}
                                        name={`passengers[${index}][title]`}
                                        required
                                        defaultValue="mr"
                                        className={selectClasses}
                                    >
                                        {titleOptions.map((title) => (
                                            <option key={title} value={title}>
                                                {titleLabels[title]}
                                            </option>
                                        ))}
                                    </select>
                                    <FieldError
                                        message={
                                            errors[`passengers.${index}.title`]
                                        }
                                    />
                                </div>
                                <div className="grid gap-1">
                                    <Label
                                        htmlFor={`passenger-${index}-gender`}
                                    >
                                        Gender
                                    </Label>
                                    <select
                                        id={`passenger-${index}-gender`}
                                        name={`passengers[${index}][gender]`}
                                        required
                                        defaultValue="m"
                                        className={selectClasses}
                                    >
                                        <option value="m">Male</option>
                                        <option value="f">Female</option>
                                        <option value="x">
                                            Prefer not to say
                                        </option>
                                    </select>
                                    <FieldError
                                        message={
                                            errors[`passengers.${index}.gender`]
                                        }
                                    />
                                </div>
                                <div className="grid gap-1">
                                    <Label htmlFor={`passenger-${index}-given`}>
                                        First name
                                    </Label>
                                    <Input
                                        id={`passenger-${index}-given`}
                                        name={`passengers[${index}][given_name]`}
                                        required
                                        defaultValue={
                                            index === 0
                                                ? leadDefaults.givenName
                                                : ''
                                        }
                                        className={inputClasses}
                                    />
                                    <FieldError
                                        message={
                                            errors[
                                                `passengers.${index}.given_name`
                                            ]
                                        }
                                    />
                                </div>
                                <div className="grid gap-1">
                                    <Label
                                        htmlFor={`passenger-${index}-family`}
                                    >
                                        Last name
                                    </Label>
                                    <Input
                                        id={`passenger-${index}-family`}
                                        name={`passengers[${index}][family_name]`}
                                        required
                                        defaultValue={
                                            index === 0
                                                ? leadDefaults.familyName
                                                : ''
                                        }
                                        className={inputClasses}
                                    />
                                    <FieldError
                                        message={
                                            errors[
                                                `passengers.${index}.family_name`
                                            ]
                                        }
                                    />
                                </div>
                                <div className="grid gap-1">
                                    <Label htmlFor={`passenger-${index}-born`}>
                                        Date of birth
                                    </Label>
                                    <Input
                                        id={`passenger-${index}-born`}
                                        type="date"
                                        name={`passengers[${index}][born_on]`}
                                        required
                                        className={inputClasses}
                                    />
                                    <FieldError
                                        message={
                                            errors[
                                                `passengers.${index}.born_on`
                                            ]
                                        }
                                    />
                                </div>
                                <div className="grid gap-1">
                                    <Label htmlFor={`passenger-${index}-phone`}>
                                        Phone (international format)
                                    </Label>
                                    <Input
                                        id={`passenger-${index}-phone`}
                                        type="tel"
                                        name={`passengers[${index}][phone_number]`}
                                        required
                                        placeholder="+442071234567"
                                        className={inputClasses}
                                    />
                                    <FieldError
                                        message={
                                            errors[
                                                `passengers.${index}.phone_number`
                                            ]
                                        }
                                    />
                                </div>
                                <div className="grid gap-1 sm:col-span-2">
                                    <Label htmlFor={`passenger-${index}-email`}>
                                        Email for tickets
                                    </Label>
                                    <Input
                                        id={`passenger-${index}-email`}
                                        type="email"
                                        name={`passengers[${index}][email]`}
                                        required
                                        defaultValue={
                                            index === 0
                                                ? leadDefaults.email
                                                : ''
                                        }
                                        className={inputClasses}
                                    />
                                    <FieldError
                                        message={
                                            errors[`passengers.${index}.email`]
                                        }
                                    />
                                </div>
                            </CardContent>
                        </Card>
                    ))}

                    {cardMode ? (
                        <Card className="py-0">
                            <CardHeader className="px-5 pt-5 pb-2">
                                <CardTitle className="text-base">
                                    Payment card
                                </CardTitle>
                            </CardHeader>
                            <CardContent className="flex flex-col gap-3 px-5 pb-5">
                                <DuffelCardForm
                                    ref={cardFormRef}
                                    clientKey={componentClientKey as string}
                                    intent="to-create-card-for-temporary-use"
                                    onCreateCardForTemporaryUseSuccess={
                                        handleCardCreated
                                    }
                                    onCreateCardForTemporaryUseFailure={() => {
                                        setCardError(
                                            'Your card could not be captured. Please check the details and try again.',
                                        );
                                        setCardBusy(false);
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
                                {errors.threeDSecureSessionId ? (
                                    <p
                                        role="alert"
                                        className="text-sm font-medium text-red-600"
                                    >
                                        {errors.threeDSecureSessionId}
                                    </p>
                                ) : null}
                                <p className="text-xs text-pretty text-muted-foreground">
                                    Card details are entered into Duffel's
                                    secure form and never reach our servers. You
                                    may be asked to verify the payment with your
                                    bank (3-D Secure).
                                </p>
                            </CardContent>
                        </Card>
                    ) : null}

                    <p className="text-sm text-pretty text-muted-foreground">
                        These details are sent to Duffel and the airline to
                        issue the tickets, exactly as entered. Double-check
                        spelling before confirming.
                    </p>

                    {cardMode ? (
                        <Button
                            type="button"
                            onClick={handlePayClick}
                            disabled={processing || cardBusy}
                            className="w-fit"
                        >
                            {processing
                                ? 'Confirming booking…'
                                : cardBusy
                                  ? 'Authenticating card…'
                                  : submitLabel}
                        </Button>
                    ) : (
                        <Button
                            type="submit"
                            disabled={processing}
                            className="w-fit"
                        >
                            {processing ? 'Confirming booking…' : submitLabel}
                        </Button>
                    )}
                </>
            )}
        </Form>
    );
}
