export default function MarketingAttributionVisual() {
    return (
        <svg
            role="img"
            aria-label="Marketing attribution flow diagram showing multi-channel tracking"
            viewBox="0 0 500 280"
            width="100%"
            xmlns="http://www.w3.org/2000/svg"
        >
            <title>Marketing Attribution Fix</title>
            <desc>Multi-channel attribution flow from ad channels through tracking layer to conversion data</desc>

            <rect width="500" height="280" fill="var(--card)" rx="4" />

            {/* Channel boxes */}
            {[
                { x: 20, label: "GOOGLE ADS", sub: "paid search" },
                { x: 120, label: "META ADS", sub: "paid social" },
                { x: 220, label: "EMAIL", sub: "newsletter" },
                { x: 320, label: "ORGANIC", sub: "SEO" },
            ].map((ch) => (
                <g key={ch.label}>
                    <rect x={ch.x} y="20" width="80" height="40" rx="2" fill="var(--background)" stroke="var(--border)" strokeWidth="1" />
                    <text x={ch.x + 40} y="37" textAnchor="middle" fill="var(--foreground)" fontSize="7" fontFamily="var(--font-mono)">{ch.label}</text>
                    <text x={ch.x + 40} y="50" textAnchor="middle" fill="var(--muted-foreground)" fontSize="6" fontFamily="var(--font-mono)">{ch.sub}</text>
                    {/* Arrows converging */}
                    <line x1={ch.x + 40} y1="60" x2="230" y2="100" stroke="var(--border)" strokeWidth="0.75" />
                </g>
            ))}

            {/* Tracking layer */}
            <rect x="150" y="100" width="160" height="50" rx="2" fill="color-mix(in oklab, var(--primary) 12%, var(--background))" stroke="var(--primary)" strokeWidth="1.5" />
            <text x="230" y="122" textAnchor="middle" fill="var(--primary)" fontSize="8" fontFamily="var(--font-mono)" letterSpacing="0.06em">TRACKING LAYER</text>
            <text x="230" y="138" textAnchor="middle" fill="var(--muted-foreground)" fontSize="6.5" fontFamily="var(--font-mono)">server-side · deduplication · UTM</text>

            {/* Arrow down from tracking layer */}
            <line x1="230" y1="150" x2="230" y2="175" stroke="var(--primary)" strokeWidth="1.5" />
            <polygon points="226,175 230,183 234,175" fill="var(--primary)" />

            {/* Attribution output */}
            <rect x="100" y="183" width="260" height="80" rx="2" fill="var(--background)" stroke="var(--border)" strokeWidth="1" />
            <text x="230" y="200" textAnchor="middle" fill="var(--muted-foreground)" fontSize="7" fontFamily="var(--font-mono)" letterSpacing="0.08em">ATTRIBUTED CONVERSIONS</text>
            <line x1="110" y1="208" x2="350" y2="208" stroke="var(--border)" strokeWidth="0.5" />

            {/* Attribution bars */}
            {[
                { label: "Google Ads", w: 120, pct: "43%" },
                { label: "Meta Ads", w: 80, pct: "29%" },
                { label: "Email", w: 50, pct: "18%" },
                { label: "Organic", w: 28, pct: "10%" },
            ].map((b, i) => (
                <g key={b.label}>
                    <text x="115" y={225 + i * 10} fill="var(--muted-foreground)" fontSize="6" fontFamily="var(--font-mono)">{b.label}</text>
                    <rect x="165" y={218 + i * 10} width={b.w} height="7" rx="1" fill="var(--primary)" opacity={0.9 - i * 0.15} />
                    <text x={170 + b.w} y={225 + i * 10} fill="var(--muted-foreground)" fontSize="6" fontFamily="var(--font-mono)">{b.pct}</text>
                </g>
            ))}

            <text x="10" y="274" fill="var(--muted-foreground)" fontSize="7" fontFamily="var(--font-mono)" letterSpacing="0.08em">MARKETING ATTRIBUTION ARCHITECTURE</text>
        </svg>
    );
}
