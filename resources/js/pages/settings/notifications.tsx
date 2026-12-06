import { Form, Head } from '@inertiajs/react';
import Heading from '@/components/heading';
import InputError from '@/components/input-error';
import { Button } from '@/components/ui/button';
import { Checkbox } from '@/components/ui/checkbox';
import { Label } from '@/components/ui/label';

export default function NotificationSettings({
    preferences,
}: {
    preferences: { email: boolean; in_app: boolean };
}) {
    return (
        <>
            <Head title="Notifications" />

            <Heading
                variant="small"
                title="Notifications"
                description="Choose how Leappoint updates you about inquiries, case progress, appointments and payments"
            />

            <Form
                action="/settings/notifications"
                method="patch"
                options={{ preserveScroll: true }}
                className="space-y-6"
            >
                {({ processing, errors }) => (
                    <>
                        <div className="flex items-start gap-3 rounded-lg border p-4">
                            <Checkbox
                                id="email"
                                name="email"
                                value="1"
                                defaultChecked={preferences.email}
                                className="mt-0.5"
                            />
                            <div className="grid gap-1">
                                <Label htmlFor="email">
                                    Email notifications
                                </Label>
                                <p className="text-sm text-pretty text-muted-foreground">
                                    Email copies of quotes, messages, case
                                    updates, appointment changes and payment
                                    results. Account emails such as password
                                    resets are always sent.
                                </p>
                                <InputError message={errors.email} />
                            </div>
                        </div>

                        <div className="flex items-start gap-3 rounded-lg border p-4">
                            <Checkbox
                                id="in_app"
                                name="in_app"
                                value="1"
                                defaultChecked={preferences.in_app}
                                className="mt-0.5"
                            />
                            <div className="grid gap-1">
                                <Label htmlFor="in_app">
                                    In-app notifications
                                </Label>
                                <p className="text-sm text-pretty text-muted-foreground">
                                    Keep updates in your notification list in
                                    the customer or provider workspace.
                                </p>
                                <InputError message={errors.in_app} />
                            </div>
                        </div>

                        <Button disabled={processing} data-test="save-notifications-button">
                            Save
                        </Button>
                    </>
                )}
            </Form>
        </>
    );
}
