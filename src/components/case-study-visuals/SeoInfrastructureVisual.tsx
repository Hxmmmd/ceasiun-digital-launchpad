export default function SeoInfrastructureVisual() {
    return (
        <svg
            role="img"
            aria-label="Technical SEO infrastructure diagnostic visualization"
            viewBox="0 0 500 300"
            width="100%"
            xmlns="http://www.w3.org/2000/svg"
        >
            <title>SEO Infrastructure Recovery</title>
            <desc>Site crawl tree with status indicators and Core Web Vitals performance gauges</desc>

            <rect width="500" height="300" fill="var(--card)" rx="4" />

            {/* Crawl tree header */}
            <text x="10" y="25" fill="var(--muted-foreground)" fontSize="7" fontFamily="var(--font-mono)" letterSpacing="0.08em">SITE CRAWL COVERAGE</text>
            <line x1="10" y1="32" x2="490" y2="32" stroke="var(--border)" strokeWidth="0.5" />

            {/* Root homepage */}
            <rect x="210" y="40" width="80" height="28" rx="2" fill="color-mix(in oklab, var(--primary) 12%, var(--background))" stroke="var(--primary)" strokeWidth="1.5" />
            <text x="250" y="52" textAnchor="middle" fill="var(--primary)" fontSize="7" fontFamily="var(--font-mono)">Homepage</text>
            <text x="250" y="62" textAnchor="middle" fill="var(--muted-foreground)" fontSize="6" fontFamily="var(--font-mono)">/ root</text>

            {/* Level 2 nodes */}
            {[
                { x: 60, label: "/services", status: "ok" },
                { x: 160, label: "/about", status: "ok" },
                { x: 265, label: "/blog", status: "warn" },
                { x: 365, label: "/contact", status: "ok" },
            ].map((n) => (
                <g key={n.label}>
                    <line x1={n.x + 40} y1="90" x2="250" y2="68" stroke="var(--border)" strokeWidth="0.5" />
                    <rect x={n.x} y="90" width="80" height="28" rx="2" fill="var(--background)" stroke={n.status === "ok" ? "var(--border)" : "var(--primary)"} strokeWidth="1" />
                    <text x={n.x + 40} y="102" textAnchor="middle" fill="var(--foreground)" fontSize="6.5" fontFamily="var(--font-mono)">{n.label}</text>
                    <circle cx={n.x + 72} cy="96" r="4" fill={n.status === "ok" ? "var(--primary)" : "oklch(0.65 0.18 50)"} opacity="0.8" />
                </g>
            ))}

            {/* Level 3 — sub pages */}
            {[
                { x: 20, label: "/web-dev", parent: 100, status: "ok" },
                { x: 100, label: "/app-dev", parent: 100, status: "redirect" },
                { x: 180, label: "/post-1", parent: 305, status: "ok" },
                { x: 260, label: "/post-2", parent: 305, status: "broken" },
                { x: 340, label: "/post-3", parent: 305, status: "ok" },
                { x: 420, label: "/team", parent: 200, status: "ok" },
            ].map((n) => (
                <g key={n.label}>
                    <line x1={n.x + 40} y1="150" x2={n.parent} y2="118" stroke="var(--border)" strokeWidth="0.5" opacity="0.6" />
                    <rect x={n.x} y="150" width="80" height="22" rx="1" fill="var(--background)" stroke="var(--border)" strokeWidth="0.5" />
                    <text x={n.x + 40} y="163" textAnchor="middle" fill="var(--muted-foreground)" fontSize="6" fontFamily="var(--font-mono)">{n.label}</text>
                    <circle cx={n.x + 72} cy="156" r="3" fill={n.status === "ok" ? "var(--primary)" : n.status === "redirect" ? "oklch(0.65 0.18 50)" : "oklch(0.55 0.22 25)"} opacity="0.8" />
                </g>
            ))}

            {/* Legend */}
            <circle cx="20" cy="195" r="4" fill="var(--primary)" />
            <text x="30" y="199" fill="var(--muted-foreground)" fontSize="6.5" fontFamily="var(--font-mono)">Indexed</text>
            <circle cx="80" cy="195" r="4" fill="oklch(0.65 0.18 50)" />
            <text x="90" y="199" fill="var(--muted-foreground)" fontSize="6.5" fontFamily="var(--font-mono)">Redirect</text>
            <circle cx="145" cy="195" r="4" fill="oklch(0.55 0.22 25)" />
            <text x="155" y="199" fill="var(--muted-foreground)" fontSize="6.5" fontFamily="var(--font-mono)">Error</text>

            {/* CWV section */}
            <line x1="10" y1="210" x2="490" y2="210" stroke="var(--border)" strokeWidth="0.5" />
            <text x="10" y="225" fill="var(--muted-foreground)" fontSize="7" fontFamily="var(--font-mono)" letterSpacing="0.08em">CORE WEB VITALS</text>

            {/* LCP bar */}
            <text x="10" y="244" fill="var(--muted-foreground)" fontSize="7" fontFamily="var(--font-mono)">LCP</text>
            <rect x="45" y="234" width="200" height="10" rx="1" fill="var(--background)" stroke="var(--border)" strokeWidth="0.5" />
            <rect x="45" y="234" width="160" height="10" rx="1" fill="var(--primary)" opacity="0.7" />
            <text x="250" y="244" fill="var(--muted-foreground)" fontSize="7" fontFamily="var(--font-mono)">4.9s</text>

            {/* TBT bar */}
            <text x="10" y="264" fill="var(--muted-foreground)" fontSize="7" fontFamily="var(--font-mono)">TBT</text>
            <rect x="45" y="254" width="200" height="10" rx="1" fill="var(--background)" stroke="var(--border)" strokeWidth="0.5" />
            <rect x="45" y="254" width="190" height="10" rx="1" fill="oklch(0.55 0.22 25)" opacity="0.6" />
            <text x="250" y="264" fill="var(--muted-foreground)" fontSize="7" fontFamily="var(--font-mono)">7.8s</text>

            {/* CLS bar */}
            <text x="10" y="284" fill="var(--muted-foreground)" fontSize="7" fontFamily="var(--font-mono)">CLS</text>
            <rect x="45" y="274" width="200" height="10" rx="1" fill="var(--background)" stroke="var(--border)" strokeWidth="0.5" />
            <rect x="45" y="274" width="4" height="10" rx="1" fill="var(--primary)" opacity="0.9" />
            <text x="250" y="284" fill="var(--primary)" fontSize="7" fontFamily="var(--font-mono)">0</text>
        </svg>
    );
}
