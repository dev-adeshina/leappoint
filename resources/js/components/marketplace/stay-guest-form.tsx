import { Form } from '@inertiajs/react';
import { useEffect, useRef, useState } from 'react';
import type { ReactNode } from 'react';
import { DuffelCardPayment } from '@/components/marketplace/duffel-card-payment';
import type { DuffelCardPaymentHandle } from '@/components/marketplace/duffel-card-payment';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';

const inputClasses =
    'h-11 rounded-lg border-input bg-white px-3 text-sm shadow-sm outline-none placeholder:text-muted-foreground focus-visible:ring-[3px] focus-visible:ring-ring';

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
 * Guest/contact form for stay booking, shared by the customer and
 * provider-assisted flows. Card capture (Duffel Cards + 3DS) mirrors
 * the flight passenger form.
 */
export function StayGuestForm({
    action,
    quoteId,
    searchResultId,
    guestsCount,
    roomsCount,
    leadGuest,
    componentClientKey,
    submitLabel = 'Confirm booking',
    children,
}: {
    action: string;
    quoteId: string;
    searchResultId: string | null;
    guestsCount: number;
    roomsCount: number;
    leadGuest: {
        givenName: string;
        familyName: string;
        email: string;
    };
    componentClientKey?: string | null;
    submitLabel?: string;
    children?: ReactNode | ((errors: Record<string, string>) => ReactNode);
}) {
    const cardMode = componentClientKey !== null && componentClientKey !== '';
    const cardPaymentRef = useRef<DuffelCardPaymentHandle>(null);
    const [threeDSecureSessionId, setThreeDSecureSessionId] = useState('');
    const [cardLast4Digits, setCardLast4Digits] = useState('');
    const [cardBrand, setCardBrand] = useState('');
    const [cardBusy, setCardBusy] = useState(false);
    const pendingSubmitRef = useRef(false);

    useEffect(() => {
        if (threeDSecureSessionId && pendingSubmitRef.current) {
            pendingSubmitRef.current = false;
            (
                document.getElementById(
                    'stay-guest-form',
                ) as HTMLFormElement | null
            )?.requestSubmit();
        }
    }, [threeDSecureSessionId]);

    const handlePayClick = () => {
        pendingSubmitRef.current = true;
        cardPaymentRef.current?.pay();
    };

    const guests = Array.from(
        { length: Math.max(1, guestsCount) },
        (_, index) => index,
    );

    return (
        <Form
            id="stay-guest-form"
            method="post"
            action={action}
            disableWhileProcessing
            className="flex flex-col gap-4"
        >
            {({ processing, errors }) => (
                <>
                    <input type="hidden" name="quoteId" value={quoteId} />
                    <input
                        type="hidden"
                        name="searchResultId"
                        value={searchResultId ?? ''}
                    />
                    <input
                        type="hidden"
                        name="guestsCount"
                        value={guestsCount}
                    />
                    <input type="hidden" name="roomsCount" value={roomsCount} />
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
                    {errors.guests ? (
                        <p
                            role="alert"
                            className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm font-medium text-red-700 dark:border-red-900 dark:bg-red-950 dark:text-red-300"
                        >
                            {errors.guests}
                        </p>
                    ) : null}

                    <Card className="py-0">
                        <CardHeader className="px-5 pt-5 pb-2">
                            <CardTitle className="text-base">Guests</CardTitle>
                        </CardHeader>
                        <CardContent className="grid gap-4 px-5 pb-5 sm:grid-cols-2">
                            {guests.map((index) => (
                                <div
                                    key={index}
                                    className="grid gap-4 sm:col-span-2 sm:grid-cols-3"
                                >
                                    <div className="grid gap-1">
                                        <Label htmlFor={`guest-${index}-given`}>
                                            Guest {index + 1}: first name
                                        </Label>
                                        <Input
                                            id={`guest-${index}-given`}
                                            name={`guests[${index}][given_name]`}
                                            required
                                            defaultValue={
                                                index === 0
                                                    ? leadGuest.givenName
                                                    : ''
                                            }
                                            className={inputClasses}
                                        />
                                        <FieldError
                                            message={
                                                errors[
                                                    `guests.${index}.given_name`
                                                ]
                                            }
                                        />
                                    </div>
                                    <div className="grid gap-1">
                                        <Label
                                            htmlFor={`guest-${index}-family`}
                                        >
                                            Last name
                                        </Label>
                                        <Input
                                            id={`guest-${index}-family`}
                                            name={`guests[${index}][family_name]`}
                                            required
                                            defaultValue={
                                                index === 0
                                                    ? leadGuest.familyName
                                                    : ''
                                            }
                                            className={inputClasses}
                                        />
                                        <FieldError
                                            message={
                                                errors[
                                                    `guests.${index}.family_name`
                                                ]
                                            }
                                        />
                                    </div>
                                    <div className="grid gap-1">
                                        <Label htmlFor={`guest-${index}-born`}>
                                            Date of birth
                                        </Label>
                                        <Input
                                            id={`guest-${index}-born`}
                                            type="date"
                                            name={`guests[${index}][born_on]`}
                                            required
                                            className={inputClasses}
                                        />
                                        <FieldError
                                            message={
                                                errors[
                                                    `guests.${index}.born_on`
                                                ]
                                            }
                                        />
                                    </div>
                                </div>
                            ))}
                            <div className="grid gap-1">
                                <Label htmlFor="stay-email">
                                    Email for confirmation
                                </Label>
                                <Input
                                    id="stay-email"
                                    type="email"
                                    name="email"
                                    required
                                    defaultValue={leadGuest.email}
                                    className={inputClasses}
                                />
                                <FieldError message={errors.email} />
                            </div>
                            <div className="grid gap-1">
                                <Label htmlFor="stay-phone">
                                    Phone (international format)
                                </Label>
                                <Input
                                    id="stay-phone"
                                    type="tel"
                                    name="phone_number"
                                    required
                                    placeholder="+442071234567"
                                    className={inputClasses}
                                />
                                <FieldError message={errors.phone_number} />
                            </div>
                            <div className="grid gap-1 sm:col-span-2">
                                <Label htmlFor="stay-requests">
                                    Special requests (optional)
                                </Label>
                                <Input
                                    id="stay-requests"
                                    name="specialRequests"
                                    placeholder="Early check-in, airport-facing room…"
                                    className={inputClasses}
                                />
                                <FieldError message={errors.specialRequests} />
                            </div>
                        </CardContent>
                    </Card>

                    {cardMode ? (
                        <>
                            <DuffelCardPayment
                                ref={cardPaymentRef}
                                componentClientKey={
                                    componentClientKey as string
                                }
                                resourceId={quoteId}
                                onSessionReady={(sessionId, last4, brand) => {
                                    setCardLast4Digits(last4);
                                    setCardBrand(brand);
                                    setThreeDSecureSessionId(sessionId);
                                }}
                                onBusyChange={setCardBusy}
                            />
                            {errors.threeDSecureSessionId ? (
                                <p
                                    role="alert"
                                    className="text-sm font-medium text-red-600"
                                >
                                    {errors.threeDSecureSessionId}
                                </p>
                            ) : null}
                        </>
                    ) : null}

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
