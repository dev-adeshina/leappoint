/**
 * Hand-drawn top-down airplane line illustration used as a watermark
 * motif across the redesign (Bauhaus line work + travel theme).
 * Pure inline SVG — recolours via `currentColor`.
 */
export function AirplaneWatermark({ className }: { className?: string }) {
    return (
        <svg
            aria-hidden="true"
            viewBox="0 0 240 240"
            fill="none"
            stroke="currentColor"
            strokeWidth="3"
            strokeLinejoin="round"
            strokeLinecap="round"
            className={className}
        >
            {/* Fuselage */}
            <path d="M120 12 C137 44 141 84 141 118 L141 197 C141 211 133 220 120 220 C107 220 99 211 99 197 L99 118 C99 84 103 44 120 12 Z" />
            {/* Cockpit */}
            <path d="M106 54 C110 38 130 38 134 54" />
            {/* Main wings */}
            <path d="M101 116 L26 152 C17 156 20 168 31 165 L99 141 Z" />
            <path d="M139 116 L214 152 C223 156 220 168 209 165 L141 141 Z" />
            {/* Engines */}
            <circle cx="74" cy="143" r="8" />
            <circle cx="166" cy="143" r="8" />
            {/* Tail wings */}
            <path d="M103 195 L62 214 C55 217 58 225 67 222 L103 208 Z" />
            <path d="M137 195 L178 214 C185 217 182 225 173 222 L137 208 Z" />
            {/* Cabin windows */}
            <circle
                cx="120"
                cy="82"
                r="3.5"
                fill="currentColor"
                stroke="none"
            />
            <circle
                cx="120"
                cy="102"
                r="3.5"
                fill="currentColor"
                stroke="none"
            />
            <circle
                cx="120"
                cy="122"
                r="3.5"
                fill="currentColor"
                stroke="none"
            />
            <circle
                cx="120"
                cy="142"
                r="3.5"
                fill="currentColor"
                stroke="none"
            />
            <circle
                cx="120"
                cy="162"
                r="3.5"
                fill="currentColor"
                stroke="none"
            />
        </svg>
    );
}
