export default function BrandConsolidationVisual() {
    return (
        <svg
            role="img"
            aria-label="Brand system consolidation grid showing logo, colors, and typography"
            viewBox="0 0 500 300"
            width="100%"
            xmlns="http://www.w3.org/2000/svg"
        >
            <title>Brand Digital Presence Consolidation</title>
            <desc>Brand system grid with logo variations, colour palette, typography hierarchy, and channel icons</desc>

            <rect width="500" height="300" fill="var(--card)" rx="4" />

            {/* Logo row */}
            <text x="10" y="25" fill="var(--muted-foreground)" fontSize="7" fontFamily="var(--font-mono)" letterSpacing="0.08em">LOGO SYSTEM</text>
            <line x1="10" y1="32" x2="310" y2="32" stroke="var(--border)" strokeWidth="0.5" />

            {/* Primary logo */}
            <rect x="10" y="40" width="80" height="50" rx="2" fill="var(--background)" stroke="var(--primary)" strokeWidth="1.5" />
            <circle cx="50" cy="62" r="10" fill="none" stroke="var(--primary)" strokeWidth="1.5" />
            <text x="50" y="82" textAnchor="middle" fill="var(--foreground)" fontSize="8" fontFamily="var(--font-display)" letterSpacing="-0.03em">BRAND</text>

            {/* Icon only */}
            <rect x="100" y="40" width="50" height="50" rx="2" fill="var(--background)" stroke="var(--border)" strokeWidth="1" />
            <circle cx="125" cy="65" r="10" fill="none" stroke="var(--primary)" strokeWidth="1.5" />

            {/* Wordmark */}
            <rect x="160" y="40" width="100" height="50" rx="2" fill="var(--background)" stroke="var(--border)" strokeWidth="1" />
            <text x="210" y="68" textAnchor="middle" fill="var(--foreground)" fontSize="10" fontFamily="var(--font-display)" letterSpacing="-0.04em">WORDMARK</text>

            {/* Colour row */}
            <text x="10" y="118" fill="var(--muted-foreground)" fontSize="7" fontFamily="var(--font-mono)" letterSpacing="0.08em">COLOUR PALETTE</text>
            <line x1="10" y1="125" x2="310" y2="125" stroke="var(--border)" strokeWidth="0.5" />

            {[
                { x: 10, fill: "var(--foreground)", label: "Primary" },
                { x: 60, fill: "var(--primary)", label: "Accent" },
                { x: 110, fill: "var(--muted-foreground)", label: "Secondary" },
                { x: 160, fill: "var(--border)", label: "Border" },
                { x: 210, fill: "var(--card)", label: "Surface" },
            ].map((swatch) => (
                <g key={swatch.label}>
                    <rect x={swatch.x} y="130" width="40" height="40" rx="2" fill={swatch.fill} stroke="var(--border)" strokeWidth="0.75" />
                    <text x={swatch.x + 20} y="183" textAnchor="middle" fill="var(--muted-foreground)" fontSize="5.5" fontFamily="var(--font-mono)">{swatch.label}</text>
                </g>
            ))}

            {/* Typography row */}
            <text x="10" y="202" fill="var(--muted-foreground)" fontSize="7" fontFamily="var(--font-mono)" letterSpacing="0.08em">TYPOGRAPHY HIERARCHY</text>
            <line x1="10" y1="209" x2="310" y2="209" stroke="var(--border)" strokeWidth="0.5" />

            <text x="10" y="228" fill="var(--foreground)" fontSize="16" fontFamily="var(--font-display)" letterSpacing="-0.04em">Heading Style</text>
            <text x="10" y="246" fill="var(--foreground)" fontSize="10" fontFamily="var(--font-sans)">Body copy — readable at scale</text>
            <text x="10" y="260" fill="var(--muted-foreground)" fontSize="8" fontFamily="var(--font-mono)" letterSpacing="0.08em">LABEL STYLE</text>

            {/* Channel icons — right panel */}
            <rect x="320" y="10" width="170" height="280" rx="2" fill="var(--background)" stroke="var(--border)" strokeWidth="1" />
            <text x="330" y="28" fill="var(--muted-foreground)" fontSize="7" fontFamily="var(--font-mono)" letterSpacing="0.08em">CHANNELS</text>
            <line x1="320" y1="35" x2="490" y2="35" stroke="var(--border)" strokeWidth="0.5" />

            {[
                { label: "Website", icon: "W" },
                { label: "Instagram", icon: "IG" },
                { label: "Email", icon: "@" },
                { label: "Print", icon: "P" },
            ].map((ch, i) => (
                <g key={ch.label}>
                    <rect x="330" y={45 + i * 55} width="150" height="44" rx="2" fill="var(--card)" stroke="var(--border)" strokeWidth="0.5" />
                    <rect x="338" y={53 + i * 55} width="28" height="28" rx="4" fill="color-mix(in oklab, var(--primary) 15%, var(--background))" stroke="var(--primary)" strokeWidth="1" />
                    <text x="352" y={72 + i * 55} textAnchor="middle" fill="var(--primary)" fontSize="8" fontFamily="var(--font-mono)">{ch.icon}</text>
                    <text x="376" y={68 + i * 55} fill="var(--foreground)" fontSize="8" fontFamily="var(--font-mono)">{ch.label}</text>
                    <text x="376" y="81" fill="var(--muted-foreground)" fontSize="6" fontFamily="var(--font-mono)">brand applied</text>
                </g>
            ))}

            <text x="10" y="291" fill="var(--muted-foreground)" fontSize="7" fontFamily="var(--font-mono)" letterSpacing="0.08em">BRAND SYSTEM DESIGN</text>
        </svg>
    );
}
