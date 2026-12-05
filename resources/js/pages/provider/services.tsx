import { Head } from '@inertiajs/react';
import { CheckCircle2, Pencil, Plus } from 'lucide-react';
import { useMemo, useState } from 'react';
import type { FormEvent } from 'react';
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
import { getServicesByProviderId, mockProviders } from '@/data/mock';
import { formatMoney } from '@/types/marketplace';
import type { Provider, ServiceListing } from '@/types/marketplace';

const inputClasses = 'h-11 rounded-lg bg-white';
const selectClasses =
    'border-input focus-visible:ring-ring h-11 w-full rounded-lg border bg-white px-3 text-sm shadow-sm outline-none focus-visible:ring-[3px]';
const textareaClasses =
    'border-input bg-white placeholder:text-muted-foreground focus-visible:ring-ring w-full rounded-lg border px-3 py-2 text-sm shadow-sm outline-none focus-visible:ring-[3px]';

interface ListingForm {
    name: string;
    category: string;
    pricingMethod: ServiceListing['pricingMethod'];
    price: string;
    estimatedDuration: string;
    shortDescription: string;
}

const emptyForm: ListingForm = {
    name: '',
    category: 'Student visa',
    pricingMethod: 'fixed',
    price: '',
    estimatedDuration: '',
    shortDescription: '',
};

function formString(data: FormData, key: string): string {
    const value = data.get(key);

    return typeof value === 'string' ? value.trim() : '';
}

function priceLabel(listing: ServiceListing): string {
    if (listing.pricingMethod === 'quote' || listing.price === null) {
        return 'Request a quote';
    }

    return `${listing.pricingMethod === 'both' ? 'From ' : ''}${formatMoney(listing.price, listing.currency)}`;
}

const baseProvider = mockProviders[0] as Provider;

export default function ProviderServices() {
    const [profile, setProfile] = useState({
        name: baseProvider.name,
        description: baseProvider.description,
        location: baseProvider.location,
    });
    const [profileSaved, setProfileSaved] = useState(false);
    const [listings, setListings] = useState<ServiceListing[]>(
        getServicesByProviderId(baseProvider.id),
    );
    const [form, setForm] = useState<ListingForm>(emptyForm);
    const [editingId, setEditingId] = useState<string | null>(null);
    const [formError, setFormError] = useState<string | null>(null);

    const previewProvider: Provider = useMemo(
        () => ({
            ...baseProvider,
            name: profile.name || baseProvider.name,
            description: profile.description || baseProvider.description,
            location: profile.location || baseProvider.location,
        }),
        [profile],
    );

    const saveProfile = (event: FormEvent<HTMLFormElement>) => {
        event.preventDefault();
        setProfileSaved(true);
    };

    const startEdit = (listing: ServiceListing) => {
        setEditingId(listing.id);
        setForm({
            name: listing.name,
            category: listing.category,
            pricingMethod: listing.pricingMethod,
            price: listing.price !== null ? String(listing.price) : '',
            estimatedDuration: listing.estimatedDuration,
            shortDescription: listing.shortDescription,
        });
        setFormError(null);
    };

    const cancelEdit = () => {
        setEditingId(null);
        setForm(emptyForm);
        setFormError(null);
    };

    const handleListingSubmit = (event: FormEvent<HTMLFormElement>) => {
        event.preventDefault();
        const data = new FormData(event.currentTarget);
        const name = formString(data, 'name');
        const price = Number(formString(data, 'price'));

        if (!name) {
            setFormError('Give the listing a name.');
            return;
        }

        if (form.pricingMethod !== 'quote' && (!price || price <= 0)) {
            setFormError(
                'Fixed-price listings need a price above zero — or choose “Request a quote”.',
            );
            return;
        }

        setFormError(null);
        const payload: Omit<ServiceListing, 'id'> = {
            providerId: baseProvider.id,
            providerName: profile.name || baseProvider.name,
            providerTypeLabel: baseProvider.typeLabel,
            category: form.category,
            name,
            shortDescription:
                form.shortDescription || 'Service listing (prototype).',
            deliverables: ['To be completed in the live product'],
            destinations: ['United Kingdom'],
            languages: ['English'],
            pricingMethod: form.pricingMethod,
            price: form.pricingMethod === 'quote' ? null : price,
            currency: 'GBP',
            estimatedDuration:
                form.estimatedDuration || 'To be confirmed (estimate)',
            prerequisites: [],
            terms: 'Terms to be confirmed.',
        };

        if (editingId) {
            setListings((current) =>
                current.map((item) =>
                    item.id === editingId
                        ? { ...payload, id: editingId }
                        : item,
                ),
            );
        } else {
            setListings((current) => [
                ...current,
                { ...payload, id: `svc-local-${Date.now()}` },
            ]);
        }

        cancelEdit();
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
                            <form
                                onSubmit={saveProfile}
                                className="flex flex-col gap-4"
                            >
                                <div className="grid gap-2">
                                    <Label htmlFor="profile-name">
                                        Provider name
                                    </Label>
                                    <Input
                                        id="profile-name"
                                        value={profile.name}
                                        onChange={(event) => {
                                            setProfile({
                                                ...profile,
                                                name: event.target.value,
                                            });
                                            setProfileSaved(false);
                                        }}
                                        className={inputClasses}
                                    />
                                </div>
                                <div className="grid gap-2">
                                    <Label htmlFor="profile-description">
                                        Description
                                    </Label>
                                    <textarea
                                        id="profile-description"
                                        value={profile.description}
                                        onChange={(event) => {
                                            setProfile({
                                                ...profile,
                                                description: event.target.value,
                                            });
                                            setProfileSaved(false);
                                        }}
                                        rows={3}
                                        className={textareaClasses}
                                    />
                                </div>
                                <div className="grid gap-2">
                                    <Label htmlFor="profile-location">
                                        Location
                                    </Label>
                                    <Input
                                        id="profile-location"
                                        value={profile.location}
                                        onChange={(event) => {
                                            setProfile({
                                                ...profile,
                                                location: event.target.value,
                                            });
                                            setProfileSaved(false);
                                        }}
                                        className={inputClasses}
                                    />
                                </div>
                                <div className="flex items-center gap-3">
                                    <Button
                                        type="submit"
                                        className="bg-bauhaus-blue text-white shadow-[3px_3px_0_0_var(--ink)] hover:bg-[#173FA8]"
                                    >
                                        Save profile
                                    </Button>
                                    {profileSaved ? (
                                        <span className="flex items-center gap-1.5 text-sm font-medium text-emerald-700 dark:text-emerald-300">
                                            <CheckCircle2
                                                aria-hidden="true"
                                                className="size-4.5"
                                            />
                                            Saved (prototype)
                                        </span>
                                    ) : null}
                                </div>
                            </form>
                        </CardContent>
                    </Card>

                    <div className="flex flex-col gap-2 lg:sticky lg:top-24">
                        <p className="text-sm font-semibold">Public preview</p>
                        <ProviderCard provider={previewProvider} />
                        <p className="text-xs text-pretty text-muted-foreground">
                            This is how your profile card appears in provider
                            search. Destinations, languages and hours stay as
                            approved in your application until re-reviewed.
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
                                        status="approved"
                                        label="Published"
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
                            <form
                                onSubmit={handleListingSubmit}
                                className="flex flex-col gap-4"
                            >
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
                                        />
                                    </div>
                                    <div className="grid gap-2">
                                        <Label htmlFor="listing-category">
                                            Category
                                        </Label>
                                        <select
                                            id="listing-category"
                                            value={form.category}
                                            onChange={(event) =>
                                                updateField(
                                                    'category',
                                                    event.target.value,
                                                )
                                            }
                                            className={selectClasses}
                                        >
                                            <option>Student visa</option>
                                            <option>Work visa</option>
                                            <option>Tourist visa</option>
                                            <option>Business visa</option>
                                            <option>Travel services</option>
                                        </select>
                                    </div>
                                </div>

                                <div className="grid gap-4 sm:grid-cols-3">
                                    <div className="grid gap-2">
                                        <Label htmlFor="listing-pricing">
                                            Pricing method
                                        </Label>
                                        <select
                                            id="listing-pricing"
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
                                            Price (GBP)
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
                                                form.pricingMethod === 'quote'
                                            }
                                            placeholder={
                                                form.pricingMethod === 'quote'
                                                    ? '—'
                                                    : '850'
                                            }
                                            className={inputClasses}
                                        />
                                    </div>
                                    <div className="grid gap-2">
                                        <Label htmlFor="listing-duration">
                                            Estimated duration
                                        </Label>
                                        <Input
                                            id="listing-duration"
                                            value={form.estimatedDuration}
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

                                {formError ? (
                                    <p
                                        role="alert"
                                        className="text-sm text-red-600 dark:text-red-400"
                                    >
                                        {formError}
                                    </p>
                                ) : null}

                                <div className="flex flex-wrap gap-2">
                                    <Button
                                        type="submit"
                                        className="bg-bauhaus-blue text-white shadow-[3px_3px_0_0_var(--ink)] hover:bg-[#173FA8]"
                                    >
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
                                <p className="text-xs text-muted-foreground">
                                    Prototype: listings are stored locally in
                                    this session only.
                                </p>
                            </form>
                        </CardContent>
                    </Card>
                </section>
            </div>
        </>
    );
}
