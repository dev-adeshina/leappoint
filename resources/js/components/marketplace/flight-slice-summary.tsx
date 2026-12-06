import type { FlightSlice } from '@/types/marketplace';

export function formatFlightTime(iso: string | null): string {
    if (!iso) {
        return '—';
    }

    const date = new Date(iso);

    return Number.isNaN(date.getTime())
        ? '—'
        : date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
}

export function formatFlightDay(iso: string | null): string {
    if (!iso) {
        return '';
    }

    const date = new Date(iso);

    return Number.isNaN(date.getTime())
        ? ''
        : date.toLocaleDateString([], {
              weekday: 'short',
              day: 'numeric',
              month: 'short',
          });
}

export function flightStopsLabel(slice: FlightSlice): string {
    if (slice.stops === 0) {
        return 'Non-stop';
    }

    const via = slice.segments[0]?.destination_code;

    return slice.stops === 1
        ? `1 stop${via ? ` via ${via}` : ''}`
        : `${slice.stops} stops`;
}

/**
 * Compact itinerary rendering shared by flight search, booking and
 * booking detail/list pages.
 */
export function FlightSliceSummary({ slices }: { slices: FlightSlice[] }) {
    return (
        <div className="flex flex-col gap-3">
            {slices.map((slice, index) => {
                const flightNumbers = slice.segments
                    .map((segment) => segment.flight_number)
                    .filter(Boolean)
                    .join(' · ');

                return (
                    <div key={index} className="flex flex-col gap-1">
                        <div className="flex flex-wrap items-baseline gap-x-4 gap-y-1">
                            <p className="text-lg font-bold tracking-tight">
                                {slice.origin_code ?? '—'}{' '}
                                {formatFlightTime(slice.departing_at)}
                            </p>
                            <p className="text-sm text-muted-foreground">
                                {slice.duration_label
                                    ? `${slice.duration_label} · `
                                    : ''}
                                {flightStopsLabel(slice)}
                                {flightNumbers ? ` · ${flightNumbers}` : ''}
                            </p>
                            <p className="text-lg font-bold tracking-tight">
                                {formatFlightTime(slice.arriving_at)}{' '}
                                {slice.destination_code ?? '—'}
                            </p>
                        </div>
                        <p className="text-xs text-muted-foreground">
                            {slice.origin_name} → {slice.destination_name}
                            {slice.departing_at
                                ? ` · ${formatFlightDay(slice.departing_at)}`
                                : ''}
                        </p>
                    </div>
                );
            })}
        </div>
    );
}
