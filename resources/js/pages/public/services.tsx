import { Head, router } from '@inertiajs/react';
import { RotateCcw, SearchX, SlidersHorizontal } from 'lucide-react';
import { useState } from 'react';
import { EmptyState } from '@/components/marketplace/empty-state';
import { PageHeader } from '@/components/marketplace/page-header';
import { SearchFilterBar } from '@/components/marketplace/search-filter-bar';
import { ServiceCard } from '@/components/marketplace/service-card';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { cn } from '@/lib/utils';
import type { ServiceListing } from '@/types/marketplace';

type PricingFilter = 'all' | 'fixed' | 'quote';

interface ServicesPageProps {
    services: ServiceListing[];
    categories: { id: number; name: string; count: number }[];
    destinations: string[];
    providerTypes: string[];
    languages: string[];
    filters: {
        q: string;
        category: string;
        destination: string;
        pricing: string;
        providerType: string;
        language: string;
        availability: string;
    };
}

const providerTypeLabels: Record<string, string> = {
    consultant: 'Consultant',
    travel_agent: 'Travel agent',
    tourism_agency: 'Tourism agency',
    other: 'Other travel professional',
};

export default function Services({
    services,
    categories,
    destinations,
    providerTypes,
    languages,
    filters,
}: ServicesPageProps) {
    const [query, setQuery] = useState(filters.q);
    const [category, setCategory] = useState(filters.category);
    const [destination, setDestination] = useState(filters.destination);
    const [pricing, setPricing] = useState<PricingFilter>(
        filters.pricing === 'fixed' || filters.pricing === 'quote'
            ? filters.pricing
            : 'all',
    );
    const [providerType, setProviderType] = useState(filters.providerType);
    const [language, setLanguage] = useState(filters.language);
    const [availableOnly, setAvailableOnly] = useState(
        filters.availability === 'available',
    );
    const [showFilters, setShowFilters] = useState(false);

    const hasActiveFilters = Boolean(
        query.trim() ||
        category ||
        destination ||
        pricing !== 'all' ||
        providerType ||
        language ||
        availableOnly,
    );

    const visit = (next: {
        q: string;
        category: string;
        destination: string;
        pricing: PricingFilter;
        providerType: string;
        language: string;
        availability: boolean;
    }) => {
        const params: Record<string, string> = {};

        if (next.q.trim()) {
            params.q = next.q.trim();
        }

        if (next.category) {
            params.category = next.category;
        }

        if (next.destination) {
            params.destination = next.destination;
        }

        if (next.pricing !== 'all') {
            params.pricing = next.pricing;
        }

        if (next.providerType) {
            params.providerType = next.providerType;
        }

        if (next.language) {
            params.language = next.language;
        }

        if (next.availability) {
            params.availability = 'available';
        }

        router.get('/services', params, { preserveState: true, replace: true });
    };

    const currentVisit = () =>
        visit({
            q: query,
            category,
            destination,
            pricing,
            providerType,
            language,
            availability: availableOnly,
        });

    const applyCategory = (value: string) => {
        setCategory(value);
        visit({
            q: query,
            category: value,
            destination,
            pricing,
            providerType,
            language,
            availability: availableOnly,
        });
    };

    const applyPricing = (value: PricingFilter) => {
        setPricing(value);
        visit({
            q: query,
            category,
            destination,
            pricing: value,
            providerType,
            language,
            availability: availableOnly,
        });
    };

    const applyDestination = (value: string) => {
        setDestination(value);
        visit({
            q: query,
            category,
            destination: value,
            pricing,
            providerType,
            language,
            availability: availableOnly,
        });
    };

    const applyProviderType = (value: string) => {
        setProviderType(value);
        visit({
            q: query,
            category,
            destination,
            pricing,
            providerType: value,
            language,
            availability: availableOnly,
        });
    };

    const applyLanguage = (value: string) => {
        setLanguage(value);
        visit({
            q: query,
            category,
            destination,
            pricing,
            providerType,
            language: value,
            availability: availableOnly,
        });
    };

    const applyAvailability = (value: boolean) => {
        setAvailableOnly(value);
        visit({
            q: query,
            category,
            destination,
            pricing,
            providerType,
            language,
            availability: value,
        });
    };

    const clearFilters = () => {
        setQuery('');
        setCategory('');
        setDestination('');
        setPricing('all');
        setProviderType('');
        setLanguage('');
        setAvailableOnly(false);
        router.get('/services', {}, { preserveState: true, replace: true });
    };

    const filterOptionClasses = (active: boolean) =>
        cn(
            'flex w-full items-center justify-between gap-2 rounded-lg px-2.5 py-1.5 text-left text-sm transition-colors',
            active
                ? 'bg-[#111317] font-medium text-white'
                : 'text-muted-foreground hover:bg-accent/60 hover:text-foreground',
        );

    return (
        <>
            <Head title="Services" />
            <div className="mx-auto flex max-w-[1280px] flex-col gap-6 px-6 py-10 sm:px-8 lg:py-14">
                <PageHeader
                    title="Services"
                    description="Published services from approved providers. Each listing shows its scope, pricing method and terms before you inquire."
                />

                <SearchFilterBar
                    query={query}
                    onQueryChange={setQuery}
                    onSubmit={() => currentVisit()}
                    placeholder="Search services, providers or destinations…"
                />

                <div className="lg:hidden">
                    <Button
                        type="button"
                        variant="outline"
                        aria-expanded={showFilters}
                        onClick={() => setShowFilters((value) => !value)}
                    >
                        <SlidersHorizontal aria-hidden="true" />
                        {showFilters ? 'Hide filters' : 'Show filters'}
                        {hasActiveFilters ? ' (active)' : ''}
                    </Button>
                </div>

                <div className="grid items-start gap-6 lg:grid-cols-[280px_minmax(0,1fr)]">
                    <Card
                        className={cn(
                            'py-0 lg:sticky lg:top-24',
                            !showFilters && 'hidden lg:block',
                        )}
                    >
                        <CardHeader className="flex-row items-center justify-between px-5 pt-5 pb-2">
                            <CardTitle className="flex items-center gap-2 text-base">
                                <SlidersHorizontal
                                    aria-hidden="true"
                                    className="size-4.5 text-primary"
                                />
                                Filters
                            </CardTitle>
                            {hasActiveFilters ? (
                                <Button
                                    type="button"
                                    variant="ghost"
                                    size="sm"
                                    onClick={clearFilters}
                                    className="h-auto px-1.5 py-0.5 text-xs"
                                >
                                    <RotateCcw
                                        aria-hidden="true"
                                        className="size-3.5"
                                    />
                                    Reset
                                </Button>
                            ) : null}
                        </CardHeader>
                        <CardContent className="flex flex-col gap-5 px-3 pb-5">
                            <fieldset>
                                <legend className="px-2 text-sm font-medium">
                                    Category
                                </legend>
                                <div className="mt-1.5 flex flex-col gap-0.5">
                                    <button
                                        type="button"
                                        aria-pressed={!category}
                                        onClick={() => applyCategory('')}
                                        className={filterOptionClasses(
                                            !category,
                                        )}
                                    >
                                        All categories
                                        <span className="text-xs">
                                            {categories.reduce(
                                                (total, item) =>
                                                    total + item.count,
                                                0,
                                            )}
                                        </span>
                                    </button>
                                    {categories.map((item) => (
                                        <button
                                            key={item.id}
                                            type="button"
                                            aria-pressed={
                                                category === item.name
                                            }
                                            onClick={() =>
                                                applyCategory(
                                                    category === item.name
                                                        ? ''
                                                        : item.name,
                                                )
                                            }
                                            className={filterOptionClasses(
                                                category === item.name,
                                            )}
                                        >
                                            {item.name}
                                            <span className="text-xs">
                                                {item.count}
                                            </span>
                                        </button>
                                    ))}
                                </div>
                            </fieldset>

                            <fieldset>
                                <legend className="px-2 text-sm font-medium">
                                    Pricing
                                </legend>
                                <div className="mt-1.5 flex flex-col gap-0.5">
                                    {(
                                        [
                                            ['all', 'All pricing'],
                                            ['fixed', 'Fixed price'],
                                            ['quote', 'Request a quote'],
                                        ] as [PricingFilter, string][]
                                    ).map(([value, label]) => (
                                        <button
                                            key={value}
                                            type="button"
                                            aria-pressed={pricing === value}
                                            onClick={() => applyPricing(value)}
                                            className={filterOptionClasses(
                                                pricing === value,
                                            )}
                                        >
                                            {label}
                                        </button>
                                    ))}
                                </div>
                            </fieldset>

                            <fieldset>
                                <legend className="px-2 text-sm font-medium">
                                    Provider type
                                </legend>
                                <div className="mt-1.5 flex flex-col gap-0.5">
                                    <button
                                        type="button"
                                        aria-pressed={!providerType}
                                        onClick={() => applyProviderType('')}
                                        className={filterOptionClasses(
                                            !providerType,
                                        )}
                                    >
                                        All providers
                                    </button>
                                    {providerTypes.map((type) => (
                                        <button
                                            key={type}
                                            type="button"
                                            aria-pressed={
                                                providerType === type
                                            }
                                            onClick={() =>
                                                applyProviderType(
                                                    providerType === type
                                                        ? ''
                                                        : type,
                                                )
                                            }
                                            className={filterOptionClasses(
                                                providerType === type,
                                            )}
                                        >
                                            {providerTypeLabels[type] ?? type}
                                        </button>
                                    ))}
                                </div>
                            </fieldset>

                            <div className="px-2">
                                <label
                                    htmlFor="service-language-filter"
                                    className="text-sm font-medium"
                                >
                                    Language
                                </label>
                                <select
                                    id="service-language-filter"
                                    value={language}
                                    onChange={(event) =>
                                        applyLanguage(event.target.value)
                                    }
                                    className="mt-1.5 h-9 w-full rounded-md border border-input bg-background px-2 text-sm shadow-sm outline-none focus-visible:ring-[3px] focus-visible:ring-ring"
                                >
                                    <option value="">All languages</option>
                                    {languages.map((name) => (
                                        <option key={name} value={name}>
                                            {name}
                                        </option>
                                    ))}
                                </select>
                            </div>

                            <div className="px-2">
                                <button
                                    type="button"
                                    aria-pressed={availableOnly}
                                    onClick={() =>
                                        applyAvailability(!availableOnly)
                                    }
                                    className={filterOptionClasses(availableOnly)}
                                >
                                    Has bookable consultations
                                </button>
                            </div>

                            <div className="px-2">
                                <label
                                    htmlFor="service-destination-filter"
                                    className="text-sm font-medium"
                                >
                                    Destination
                                </label>
                                <select
                                    id="service-destination-filter"
                                    value={destination}
                                    onChange={(event) =>
                                        applyDestination(event.target.value)
                                    }
                                    className="mt-1.5 h-9 w-full rounded-md border border-input bg-background px-2 text-sm shadow-sm outline-none focus-visible:ring-[3px] focus-visible:ring-ring"
                                >
                                    <option value="">All destinations</option>
                                    {destinations.map((name) => (
                                        <option key={name} value={name}>
                                            {name}
                                        </option>
                                    ))}
                                </select>
                            </div>
                        </CardContent>
                    </Card>

                    <div className="flex min-w-0 flex-col gap-4">
                        <p
                            aria-live="polite"
                            className="text-sm text-muted-foreground"
                        >
                            {services.length}{' '}
                            {services.length === 1 ? 'service' : 'services'}{' '}
                            found
                            {category ? (
                                <>
                                    {' '}
                                    in{' '}
                                    <strong className="text-foreground">
                                        {category}
                                    </strong>
                                </>
                            ) : null}
                            {filters.q ? (
                                <>
                                    {' '}
                                    for “
                                    <strong className="text-foreground">
                                        {filters.q}
                                    </strong>
                                    ”
                                </>
                            ) : null}
                        </p>

                        {services.length > 0 ? (
                            <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
                                {services.map((service) => (
                                    <ServiceCard
                                        key={service.id}
                                        service={service}
                                    />
                                ))}
                            </div>
                        ) : (
                            <EmptyState
                                icon={SearchX}
                                title="No matching services found"
                                description="Try a different search term or clear the filters to see every published service."
                                action={
                                    <Button
                                        variant="outline"
                                        onClick={clearFilters}
                                    >
                                        Clear search and filters
                                    </Button>
                                }
                            />
                        )}
                    </div>
                </div>
            </div>
        </>
    );
}
