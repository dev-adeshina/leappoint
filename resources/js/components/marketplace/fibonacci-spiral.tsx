/**
 * Golden-section tiling with a spiral drawn through its squares
 * (Fibonacci proportion motif). Decorative only — recolours via
 * `currentColor`, sized by the parent.
 */
export function FibonacciSpiral({ className }: { className?: string }) {
    return (
        <svg
            aria-hidden="true"
            viewBox="0 0 307 190"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.5"
            className={className}
            preserveAspectRatio="xMidYMid slice"
        >
            {/* Squares: 190, 117, 73, 45, 28 (descending Fibonacci tiling) */}
            <rect x="0.75" y="0.75" width="188.5" height="188.5" />
            <rect x="190.75" y="0.75" width="115.5" height="115.5" />
            <rect x="190.75" y="117.75" width="71.5" height="71.5" />
            <rect x="263.75" y="117.75" width="42.5" height="42.5" />
            <rect x="263.75" y="161.75" width="26.5" height="26.5" />
            {/* Spiral arcs through the squares */}
            <path d="M1 189 A188 188 0 0 1 189 1" />
            <path d="M191 116 A115 115 0 0 1 306 1" />
            <path d="M191 189 A72 72 0 0 1 263 117" />
            <path d="M306 160 A43 43 0 0 0 263 117" />
            <path d="M264 188 A27 27 0 0 0 291 161" />
        </svg>
    );
}
