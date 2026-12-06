import { Form, Head } from '@inertiajs/react';
import { CheckCircle2, Pencil, Plus } from 'lucide-react';
import { useMemo, useState } from 'react';
import { PageHeader } from '@/components/marketplace/page-header';
import { ProviderCard } from '@/components/marketplace/provider-card';
import { StatusBadge } from '@/components/marketplace/status-badge';
import { Button } from '@/components/ui/button';
import {
    Card,
    CardContent,
    CardDescription,
    CardHeader,
    CardTitle,
} from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Spinner } from '@/components/ui/spinner';
import { formatMoney } from '@/types/marketplace';
import type { Provider, ServiceListing } from '@/types/marketplace';

const inputClasses = 'h-11 rounded-lg bg-white';
const selectClasses =
    'border-input focus-visible:ring-ring h-11 w-full rounded-lg border bg-white px-3 text-sm shadow-sm outline-none focus-visible:ring-[3px]';
const textareaClasses =
    'border-input bg-white placeholder:text-muted-foreground focus-visible:ring-ring w-full rounded-lg border px-3 py-2 text-sm shadow-sm outline-none focus-visible:ring-[3px]';

interface ListingForm {
    providerAccountId: string;
    name: string;
    categoryId: string;
    pricingMethod: ServiceListing['pricingMethod'];
    price: string;
    currency: string;
    estimatedDuration: string;
    shortDescription: string;
    destinations: string;
    languages: string;
    terms: string;
}

function priceLabel(listing: ServiceListing): string {
    if (listing.pricingMethod === 'quote' || listing.price === null) {
        return 'Request a quote';
    }

    return `${listing.pricingMethod === 'both' ? 'From ' : ''}${formatMoney(listing.price, listing.currency)}`;
}

export default function ProviderServices({
    provider,
    listings,
    categories,
    providerAccounts,
    currencies = ['NGN', 'USD', 'GBP', 'EUR', 'ZAR', 'KES', 'GHS'],
    defaultCurrency = 'NGN',
}: {
    provider: Provider;
    listings: ServiceListing[];
    currencies?: string[];
    defaultCurrency?: string;
    categories: { id: number; name: string }[];
    providerAccounts: { id: string; name: string }[];
}) {
    const [profile, setProfile] = useState({
        name: provider.name,
        description: provider.description,
        location: provider.location,
    });
    const [editingId, setEditingId] = useState<string | null>(null);

    const emptyForm: ListingForm = {
        providerAccountId: providerAccounts[0]?.id ?? provider.id,
        name: '',
        categoryId: categories[0] ? String(categories[0].id) : '',
        pricingMethod: 'fixed',
        price: '',
        currency: defaultCurrency,
        estimatedDuration: '',
        shortDescription: '',
        destinations: '',
        languages: 'English',
        terms: '',
    };
    const [form, setForm] = useState<ListingForm>(emptyForm);

    const previewProvider: Provider = useMemo(
        () => ({
            ...provider,
            name: profile.name || provider.name,
            description: profile.description || provider.description,
            location: profile.location || provider.location,
        }),
        [profile, provider],
    );

    const listingsCount = listings.filter(
        (listing) => listing.providerId === provider.id,
    ).length;
    const previewWithCount = { ...previewProvider, listingsCount };

    const startEdit = (listing: ServiceListing) => {
        setEditingId(listing.id);
        setForm({
            providerAccountId: listing.providerId,
            name: listing.name,
            categoryId: categories.find((c) => c.name === listing.category)
                ? String(
                      categories.find((c) => c.name === listing.category)?.id ??
                          '',
                  )
                : categories[0]
                  ? String(categories[0].id)
                  : '',
            pricingMethod: listing.pricingMethod,
            price: listing.price !== null ? String(listing.price) : '',
            currency: listing.currency,
            estimatedDuration: listing.estimatedDuration,
            shortDescription: listing.shortDescription,
            destinations: listing.destinations.join(', '),
            languages: listing.languages.join(', '),
            terms: listing.terms,
        });
    };

    const cancelEdit = () => {
        setEditingId(null);
        setForm(emptyForm);
    };

    const updateField = (key: keyof ListingForm, value: string) => {
        setForm((current) => ({ ...current, [key]: value }));
    };

    return (
        <>
            <Head title="Services & profile" />
            <div className="flex flex-col gap-8">
                <PageHeader
                    title="Services & profile"
                    description="Manage what the public sees. Changes are previewed live — nothing is published until your profile is approved."
                />

                <div className="grid items-start gap-6 lg:grid-cols-[1.618fr_1fr]">
                    <Card className="py-0">
                        <CardHeader className="px-5 pt-5 pb-2">
                            <CardTitle>Public profile</CardTitle>
                            <CardDescription>
                                Business details, destinations, languages and
                                hours shown on your public profile.
                            </CardDescription>
                        </CardHeader>
                        <CardContent className="px-5 pb-6">
                            <Form
                                action={`/provider/profile/${provider.id}`}
                                method="patch"
                                disableWhileProcessing
                                className="flex flex-col gap-4"
                            >
                                {({ processing, errors, wasSuccessful }) => (
                                    <>
                                        <div className="grid gap-2">
                                            <Label htmlFor="profile-name">
                                                Provider name
                                            </Label>
                                            <Input
                                                id="profile-name"
                                                name="name"
                                                required
                                                value={profile.name}
                                                onChange={(event) =>
                                                    setProfile({
                                                        ...profile,
                                                        name: event.target
                                                            .value,
                                                    })
                                                }
                                                className={inputClasses}
                                                aria-invalid={Boolean(
                                                    errors.name,
                                                )}
                                            />
                                            {errors.name ? (
                                                <p
                                                    role="alert"
                                                    className="text-sm text-red-600 dark:text-red-400"
                                                >
                                                    {errors.name}
                                                </p>
                                            ) : null}
                                        </div>
                                        <div className="grid gap-2">
                                            <Label htmlFor="profile-description">
                                                Description
                                            </Label>
                                            <textarea
                                                id="profile-description"
                                                name="description"
                                                value={profile.description}
                                                onChange={(event) =>
                                                    setProfile({
                                                        ...profile,
                                                        description:
                                                            event.target.value,
                                                    })
                                                }
                                                rows={3}
                                                className={textareaClasses}
                                            />
                                        </div>
                                        <div className="grid gap-4 sm:grid-cols-2">
                                            <div className="grid gap-2">
                                                <Label htmlFor="profile-location">
                                                    Location
                                                </Label>
                                                <Input
                                                    id="profile-location"
                                                    name="location"
                                                    value={profile.location}
                                                    onChange={(event) =>
                                                        setProfile({
                                                            ...profile,
                                                            location:
                                                                event.target
                                                                    .value,
                                                        })
                                                    }
                                                    className={inputClasses}
                                                />
                                            </div>
                                            <div className="grid gap-2">
                                                <Label htmlFor="profile-hours">
                                                    Operating hours
                                                </Label>
                                                <Input
                                                    id="profile-hours"
                                                    name="hours"
                                                    defaultValue={
                                                        provider.hours
                                                    }
                                                    placeholder="e.g. Mon–Fri, 9:00–17:30"
                                                    className={inputClasses}
                                                />
                                            </div>
                                        </div>
                                        <div className="grid gap-4 sm:grid-cols-2">
                                            <div className="grid gap-2">
                                                <Label htmlFor="profile-destinations">
                                                    Destinations (comma
                                                    separated)
                                                </Label>
                                                <Input
                                                    id="profile-destinations"
                                                    name="destinations"
                                                    defaultValue={provider.destinations.join(
                                                        ', ',
                                                    )}
                                                    className={inputClasses}
                                                />
                                            </div>
                                            <div className="grid gap-2">
                                                <Label htmlFor="profile-languages">
                                                    Languages (comma separated)
                                                </Label>
                                                <Input
                                                    id="profile-languages"
                                                    name="languages"
                                                    defaultValue={provider.languages.join(
                                                        ', ',
                                                    )}
                                                    className={inputClasses}
                                                />
                                            </div>
                                        </div>
                                        <div className="flex items-center gap-3">
                                            <Button
                                                type="submit"
                                                disabled={processing}
                                                className="bg-bauhaus-blue text-white shadow-[3px_3px_0_0_var(--ink)] hover:bg-[#173FA8]"
                                            >
                                                {processing && <Spinner />}
                                                Save profile
                                            </Button>
                                            {wasSuccessful ? (
                                                <span className="flex items-center gap-1.5 text-sm font-medium text-emerald-700 dark:text-emerald-300">
                                                    <CheckCircle2
                                                        aria-hidden="true"
                                                        className="size-4.5"
                                                    />
                                                    Saved
                                                </span>
                                            ) : null}
                                        </div>
                                    </>
                                )}
                            </Form>
                        </CardContent>
                    </Card>

                    <div className="flex flex-col gap-2 lg:sticky lg:top-24">
                        <p className="text-sm font-semibold">Public preview</p>
                        <ProviderCard
                            provider={previewWithCount}
                            listingsCount={listingsCount}
                        />
                        <p className="text-xs text-pretty text-muted-foreground">
                            This is how your profile card appears in provider
                            search.
                        </p>
                    </div>
                </div>

                <section
                    aria-labelledby="listings-heading"
                    className="flex flex-col gap-3"
                >
                    <h2 id="listings-heading" className="font-semibold">
                        Service listings
                    </h2>

                    <div className="flex flex-col gap-3">
                        {listings.map((listing) => (
                            <Card key={listing.id} className="py-0">
                                <CardContent className="flex flex-col gap-2 px-5 py-4 sm:flex-row sm:items-center">
                                    <div className="min-w-0 flex-1">
                                        <p className="font-medium text-pretty">
                                            {listing.name}
                                        </p>
                                        <p className="text-sm text-pretty text-muted-foreground">
                                            {listing.category} ·{' '}
                                            {listing.destinations.join(', ')} ·{' '}
                                            {listing.estimatedDuration}
                                        </p>
                                    </div>
                                    <StatusBadge
                                        status={
                                            listing.status === 'suspended'
                                                ? 'suspended'
                                                : 'approved'
                                        }
                                        label={
                                            listing.status === 'suspended'
                                                ? 'Suspended'
                                                : 'Published'
                                        }
                                    />
                                    <span className="font-semibold">
                                        {priceLabel(listing)}
                                    </span>
                                    <Button
                                        type="button"
                                        size="sm"
                                        variant="outline"
                                        onClick={() => startEdit(listing)}
                                    >
                                        <Pencil aria-hidden="true" />
                                        Edit
                                    </Button>
                                </CardContent>
                            </Card>
                        ))}
                        {listings.length === 0 ? (
                            <p className="text-sm text-muted-foreground">
                                No listings yet — publish your first one below.
                            </p>
                        ) : null}
                    </div>

                    <Card className="py-0">
                        <CardHeader className="px-5 pt-5 pb-2">
                            <CardTitle className="text-base">
                                {editingId ? 'Edit listing' : 'Add a listing'}
                            </CardTitle>
                            <CardDescription>
                                Published listings must state scope, pricing
                                method, estimated duration and cancellation
                                terms before customers can inquire.
                            </CardDescription>
                        </CardHeader>
                        <CardContent className="px-5 pb-6">
                            <Form
                                action={
                                    editingId
                                        ? `/provider/services/${editingId}`
                                        : '/provider/services'
                                }
                                method={editingId ? 'patch' : 'post'}
                                disableWhileProcessing
                                onSuccess={cancelEdit}
                                className="flex flex-col gap-4"
                            >
                                {({ processing, errors }) => (
                                    <>
                                        <input
                                            type="hidden"
                                            name="providerAccountId"
                                            value={form.providerAccountId}
                                        />
                                        <div className="grid gap-4 sm:grid-cols-2">
                                            <div className="grid gap-2">
                                                <Label htmlFor="listing-name">
                                                    Service name
                                                </Label>
                                                <Input
                                                    id="listing-name"
                                                    name="name"
                                                    required
                                                    value={form.name}
                                                    onChange={(event) =>
                                                        updateField(
                                                            'name',
                                                            event.target.value,
                                                        )
                                                    }
                                                    placeholder="e.g. UK student visa — full support"
                                                    className={inputClasses}
                                                    aria-invalid={Boolean(
                                                        errors.name,
                                                    )}
                                                />
                                                {errors.name ? (
                                                    <p
                                                        role="alert"
                                                        className="text-sm text-red-600 dark:text-red-400"
                                                    >
                                                        {errors.name}
                                                    </p>
                                                ) : null}
                                            </div>
                                            <div className="grid gap-2">
                                                <Label htmlFor="listing-category">
                                                    Category
                                                </Label>
                                                <select
                                                    id="listing-category"
                                                    name="categoryId"
                                                    required
                                                    value={form.categoryId}
                                                    onChange={(event) =>
                                                        updateField(
                                                            'categoryId',
                                                            event.target.value,
                                                        )
                                                    }
                                                    className={selectClasses}
                                                >
                                                    {categories.map(
                                                        (category) => (
                                                            <option
                                                                key={
                                                                    category.id
                                                                }
                                                                value={
                                                                    category.id
                                                                }
                                                            >
                                                                {category.name}
                                                            </option>
                                                        ),
                                                    )}
                                                </select>
                                            </div>
                                        </div>

                                        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
                                            <div className="grid gap-2">
                                                <Label htmlFor="listing-pricing">
                                                    Pricing method
                                                </Label>
                                                <select
                                                    id="listing-pricing"
                                                    name="pricingMethod"
                                                    value={form.pricingMethod}
                                                    onChange={(event) =>
                                                        updateField(
                                                            'pricingMethod',
                                                            event.target.value,
                                                        )
                                                    }
                                                    className={selectClasses}
                                                >
                                                    <option value="fixed">
                                                        Fixed price
                                                    </option>
                                                    <option value="quote">
                                                        Request a quote
                                                    </option>
                                                    <option value="both">
                                                        Fixed price or quote
                                                    </option>
                                                </select>
                                            </div>
                                            <div className="grid gap-2">
                                                <Label htmlFor="listing-price">
                                                    Price ({form.currency})
                                                </Label>
                                                <Input
                                                    id="listing-price"
                                                    name="price"
                                                    type="number"
                                                    min="0"
                                                    step="0.01"
                                                    value={form.price}
                                                    onChange={(event) =>
                                                        updateField(
                                                            'price',
                                                            event.target.value,
                                                        )
                                                    }
                                                    disabled={
                                                        form.pricingMethod ===
                                                        'quote'
                                                    }
                                                    placeholder={
                                                        form.pricingMethod ===
                                                        'quote'
                                                            ? '—'
                                                            : '850'
                                                    }
                                                    className={inputClasses}
                                                    aria-invalid={Boolean(
                                                        errors.price,
                                                    )}
                                                />
                                                {errors.price ? (
                                                    <p
                                                        role="alert"
                                                        className="text-sm text-red-600 dark:text-red-400"
                                                    >
                                                        {errors.price}
                                                    </p>
                                                ) : null}
                                            </div>
                                            <div className="grid gap-2">
                                                <Label htmlFor="listing-currency">
                                                    Currency
                                                </Label>
                                                <select
                                                    id="listing-currency"
                                                    name="currency"
                                                    value={form.currency}
                                                    onChange={(event) =>
                                                        updateField(
                                                            'currency',
                                                            event.target.value,
                                                        )
                                                    }
                                                    disabled={
                                                        form.pricingMethod ===
                                                        'quote'
                                                    }
                                                    className={selectClasses}
                                                >
                                                    {currencies.map(
                                                        (currency) => (
                                                            <option
                                                                key={currency}
                                                                value={currency}
                                                            >
                                                                {currency}
                                                            </option>
                                                        ),
                                                    )}
                                                </select>
                                                {errors.currency ? (
                                                    <p
                                                        role="alert"
                                                        className="text-sm text-red-600 dark:text-red-400"
                                                    >
                                                        {errors.currency}
                                                    </p>
                                                ) : null}
                                            </div>
                                            <div className="grid gap-2">
                                                <Label htmlFor="listing-duration">
                                                    Estimated duration
                                                </Label>
                                                <Input
                                                    id="listing-duration"
                                                    name="estimatedDuration"
                                                    value={
                                                        form.estimatedDuration
                                                    }
                                                    onChange={(event) =>
                                                        updateField(
                                                            'estimatedDuration',
                                                            event.target.value,
                                                        )
                                                    }
                                                    placeholder="6–10 weeks (estimate)"
                                                    className={inputClasses}
                                                />
                                            </div>
                                        </div>

                                        <div className="grid gap-2">
                                            <Label htmlFor="listing-description">
                                                Short description
                                            </Label>
                                            <textarea
                                                id="listing-description"
                                                name="shortDescription"
                                                value={form.shortDescription}
                                                onChange={(event) =>
                                                    updateField(
                                                        'shortDescription',
                                                        event.target.value,
                                                    )
                                                }
                                                rows={3}
                                                placeholder="What is included, who it is for…"
                                                className={textareaClasses}
                                            />
                                        </div>

                                        <div className="grid gap-4 sm:grid-cols-2">
                                            <div className="grid gap-2">
                                                <Label htmlFor="listing-destinations">
                                                    Destinations (comma
                                                    separated)
                                                </Label>
                                                <Input
                                                    id="listing-destinations"
                                                    name="destinations"
                                                    value={form.destinations}
                                                    onChange={(event) =>
                                                        updateField(
                                                            'destinations',
                                                            event.target.value,
                                                        )
                                                    }
                                                    placeholder="United Kingdom"
                                                    className={inputClasses}
                                                />
                                            </div>
                                            <div className="grid gap-2">
                                                <Label htmlFor="listing-languages">
                                                    Languages (comma separated)
                                                </Label>
                                                <Input
                                                    id="listing-languages"
                                                    name="languages"
                                                    value={form.languages}
                                                    onChange={(event) =>
                                                        updateField(
                                                            'languages',
                                                            event.target.value,
                                                        )
                                                    }
                                                    className={inputClasses}
                                                />
                                            </div>
                                        </div>

                                        <div className="grid gap-2">
                                            <Label htmlFor="listing-terms">
                                                Cancellation / refund terms
                                            </Label>
                                            <textarea
                                                id="listing-terms"
                                                name="terms"
                                                value={form.terms}
                                                onChange={(event) =>
                                                    updateField(
                                                        'terms',
                                                        event.target.value,
                                                    )
                                                }
                                                rows={2}
                                                className={textareaClasses}
                                            />
                                        </div>

                                        <div className="flex flex-wrap gap-2">
                                            <Button
                                                type="submit"
                                                disabled={processing}
                                                className="bg-bauhaus-blue text-white shadow-[3px_3px_0_0_var(--ink)] hover:bg-[#173FA8]"
                                            >
                                                {processing && <Spinner />}
                                                {editingId ? (
                                                    'Save changes'
                                                ) : (
                                                    <>
                                                        <Plus aria-hidden="true" />
                                                        Publish listing
                                                    </>
                                                )}
                                            </Button>
                                            {editingId ? (
                                                <Button
                                                    type="button"
                                                    variant="outline"
                                                    onClick={cancelEdit}
                                                >
                                                    Cancel edit
                                                </Button>
                                            ) : null}
                                        </div>
                                    </>
                                )}
                            </Form>
                        </CardContent>
                    </Card>
                </section>
            </div>
        </>
    );
}
