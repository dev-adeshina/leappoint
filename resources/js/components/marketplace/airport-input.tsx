import { MapPin } from 'lucide-react';
import type { LucideIcon } from 'lucide-react';
import { useEffect, useId, useRef, useState } from 'react';
import { Input } from '@/components/ui/input';
import { cn } from '@/lib/utils';
import type { FlightPlace } from '@/types/marketplace';

interface AirportInputProps {
    id: string;
    /** Submitted field name — always carries the 3-letter IATA code. */
    name: string;
    label: string;
    placeholder: string;
    /** Code from the current search (e.g. from the URL), if any. */
    defaultCode?: string;
    /** Resolved place for `defaultCode`, when known server-side. */
    defaultPlace?: FlightPlace | null;
    error?: string;
    className?: string;
    /** Leading icon shown inside the field (e.g. PlaneTakeoff for From). */
    icon?: LucideIcon;
    onCodeChange?: (code: string | null) => void;
    /** Full selected place (or null when cleared) — enables From/To swap. */
    onPlaceChange?: (place: FlightPlace | null) => void;
}

const CODE_PATTERN = /^[A-Za-z]{3}$/;

/**
 * From/To place picker: type a city, country, airport name or
 * 3-letter code ("Accra", "Ghana", "Kotoka", "ACC"), then pick a
 * suggestion rendered as "Accra, Ghana - Kotoka Airport (ACC)".
 * The visible text is the label; a hidden input submits the code,
 * so the Duffel search itself is unchanged. A manually typed
 * 3-letter code is also accepted without picking a suggestion.
 */
export function AirportInput({
    id,
    name,
    label,
    placeholder,
    defaultCode = '',
    defaultPlace = null,
    error,
    className,
    icon: Icon,
    onCodeChange,
    onPlaceChange,
}: AirportInputProps) {
    const listboxId = useId();
    const [query, setQuery] = useState(defaultPlace?.label ?? defaultCode);
    const [code, setCode] = useState<string | null>(() => {
        if (defaultPlace?.code) {
            return defaultPlace.code;
        }

        return CODE_PATTERN.test(defaultCode)
            ? defaultCode.toUpperCase()
            : null;
    });
    const [places, setPlaces] = useState<FlightPlace[]>([]);
    const [open, setOpen] = useState(false);
    const [highlighted, setHighlighted] = useState(-1);
    const [searching, setSearching] = useState(false);
    const [searched, setSearched] = useState(false);
    // Skip the fetch effect for the label we just selected/initialised.
    const settledQuery = useRef(defaultPlace?.label ?? defaultCode ?? '');

    const reportCode = (next: string | null) => {
        setCode(next);
        onCodeChange?.(next);
    };

    // Notify the parent about an initial code from the URL, once.
    const initialCodeReported = useRef(false);

    useEffect(() => {
        if (!initialCodeReported.current) {
            initialCodeReported.current = true;
            onCodeChange?.(code);
        }
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, []);

    useEffect(() => {
        const trimmed = query.trim();

        if (trimmed === settledQuery.current || trimmed.length < 2) {
            setPlaces([]);
            setSearching(false);
            setSearched(false);

            return;
        }

        const controller = new AbortController();
        setSearching(true);

        const timer = window.setTimeout(() => {
            fetch(`/flights/airports?q=${encodeURIComponent(trimmed)}`, {
                headers: { Accept: 'application/json' },
                signal: controller.signal,
            })
                .then((response) =>
                    response.ok
                        ? (response.json() as Promise<{
                              places: FlightPlace[];
                          }>)
                        : Promise.reject(new Error('unavailable')),
                )
                .then((data) => {
                    setPlaces(Array.isArray(data.places) ? data.places : []);
                    setSearched(true);
                    setSearching(false);
                    setOpen(true);
                    setHighlighted(-1);
                })
                .catch(() => {
                    if (!controller.signal.aborted) {
                        setPlaces([]);
                        setSearched(true);
                        setSearching(false);
                    }
                });
        }, 200);

        return () => {
            window.clearTimeout(timer);
            controller.abort();
        };
    }, [query]);

    const selectPlace = (place: FlightPlace) => {
        settledQuery.current = place.label;
        setQuery(place.label);
        setPlaces([]);
        setOpen(false);
        setHighlighted(-1);
        reportCode(place.code);
        onPlaceChange?.(place);
    };

    const handleChange = (value: string) => {
        setQuery(value);
        setOpen(true);

        const trimmed = value.trim();

        if (CODE_PATTERN.test(trimmed)) {
            // Manually typed code (e.g. "ACC") — accepted as-is.
            const upper = trimmed.toUpperCase();
            reportCode(upper);
            onPlaceChange?.({
                type: 'airport',
                code: upper,
                name: upper,
                city: null,
                country: null,
                country_code: null,
                label: upper,
            });

            return;
        }

        if (code !== null) {
            reportCode(null);
            onPlaceChange?.(null);
        }
    };

    const handleKeyDown = (event: React.KeyboardEvent) => {
        if (event.key === 'ArrowDown' && places.length > 0) {
            event.preventDefault();
            setOpen(true);
            setHighlighted((value) =>
                value >= places.length - 1 ? 0 : value + 1,
            );
        } else if (event.key === 'ArrowUp' && places.length > 0) {
            event.preventDefault();
            setOpen(true);
            setHighlighted((value) =>
                value <= 0 ? places.length - 1 : value - 1,
            );
        } else if (event.key === 'Enter') {
            if (open && places[highlighted]) {
                event.preventDefault();
                selectPlace(places[highlighted]);
            } else if (!code) {
                // No place chosen yet — don't implicitly submit the form.
                event.preventDefault();
            }
        } else if (event.key === 'Escape') {
            setOpen(false);
            setHighlighted(-1);
        }
    };

    const showDropdown =
        open &&
        query.trim().length >= 2 &&
        query.trim() !== settledQuery.current;
    const activeDescendant =
        showDropdown && highlighted >= 0 && places[highlighted]
            ? `${listboxId}-option-${places[highlighted].code}`
            : undefined;
    const hint =
        !error && code === null && query.trim().length >= 2
            ? searching
                ? 'Searching places…'
                : searched && places.length === 0
                  ? 'No matches — try a city, country, airport name or 3-letter code.'
                  : 'Choose a place from the suggestions.'
            : null;

    return (
        <div className="flex flex-col gap-1.5">
            <label
                htmlFor={id}
                className="font-display text-[13px] leading-5 font-medium text-foreground"
            >
                {label}
            </label>
            <div className="relative">
                {Icon ? (
                    <Icon
                        aria-hidden="true"
                        className="pointer-events-none absolute top-1/2 left-3.5 size-4 -translate-y-1/2 text-muted-foreground"
                    />
                ) : null}
                <Input
                    id={id}
                    type="text"
                    role="combobox"
                    aria-expanded={showDropdown}
                    aria-controls={listboxId}
                    aria-activedescendant={activeDescendant}
                    aria-autocomplete="list"
                    autoComplete="off"
                    placeholder={placeholder}
                    value={query}
                    onChange={(event) => handleChange(event.target.value)}
                    onKeyDown={handleKeyDown}
                    onFocus={() => {
                        if (places.length > 0) {
                            setOpen(true);
                        }
                    }}
                    onBlur={() => setOpen(false)}
                    aria-invalid={Boolean(error)}
                    className={cn(className, Icon && 'ps-10')}
                />
                <input type="hidden" name={name} value={code ?? ''} />
                {showDropdown ? (
                    <ul
                        id={listboxId}
                        role="listbox"
                        aria-label={label}
                        className="absolute top-full left-0 z-30 mt-2 max-h-80 w-[min(26rem,85vw)] overflow-auto rounded-2xl border border-border bg-popover p-1.5 shadow-xl"
                    >
                        {places.map((place, index) => {
                            const subtitle =
                                [place.city, place.country]
                                    .filter(Boolean)
                                    .join(', ') || place.label;

                            return (
                                <li
                                    key={`${place.type}-${place.code}`}
                                    id={`${listboxId}-option-${place.code}`}
                                    role="option"
                                    aria-selected={index === highlighted}
                                    title={place.label}
                                    onMouseEnter={() => setHighlighted(index)}
                                    onMouseDown={(event) => {
                                        event.preventDefault();
                                        selectPlace(place);
                                    }}
                                    className={cn(
                                        'flex cursor-pointer items-center gap-3 rounded-xl px-3 py-2.5',
                                        index === highlighted && 'bg-muted',
                                    )}
                                >
                                    <span className="flex size-8 shrink-0 items-center justify-center rounded-full bg-muted text-muted-foreground">
                                        <MapPin
                                            aria-hidden="true"
                                            className="size-4"
                                        />
                                    </span>
                                    <span className="min-w-0 flex-1">
                                        <span className="block truncate font-display text-sm leading-5 font-medium text-foreground">
                                            {place.name}
                                        </span>
                                        <span className="block truncate font-body text-[13px] leading-5 font-light text-muted-foreground">
                                            {subtitle}
                                        </span>
                                    </span>
                                    <span className="shrink-0 rounded-full border border-border px-2 py-0.5 font-display text-[11px] font-medium text-muted-foreground tabular-nums">
                                        {place.code}
                                    </span>
                                </li>
                            );
                        })}
                        {!searching && searched && places.length === 0 ? (
                            <li className="px-3 py-2 font-body text-[13px] leading-5 font-light text-muted-foreground">
                                No places match “{query.trim()}” — try a city,
                                country, airport name or 3-letter code.
                            </li>
                        ) : null}
                    </ul>
                ) : null}
            </div>
            {error ? (
                <p
                    role="alert"
                    className="font-body text-[13px] leading-5 font-light text-red-600"
                >
                    {error}
                </p>
            ) : hint ? (
                <p className="font-body text-xs leading-4 font-light text-muted-foreground">
                    {hint}
                </p>
            ) : null}
        </div>
    );
}
