import { Form } from '@inertiajs/react';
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
    children?: ReactNode | ((errors: Record<string, string>) => ReactNode);
}) {
    const passengers = offer.passengers.length > 0 ? offer.passengers : [null];

    return (
        <Form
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

                    <p className="text-sm text-pretty text-muted-foreground">
                        These details are sent to Duffel and the airline to
                        issue the tickets, exactly as entered. Double-check
                        spelling before confirming.
                    </p>

                    <Button
                        type="submit"
                        disabled={processing}
                        className="w-fit"
                    >
                        {processing ? 'Confirming booking…' : submitLabel}
                    </Button>
                </>
            )}
        </Form>
    );
}
