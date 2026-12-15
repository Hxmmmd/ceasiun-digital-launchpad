export default function WebsiteAsAsset() {
    const pillars = [
        { label: "DOMAIN", sub: "identity & trust", detail: "Your address on the web" },
        { label: "HOSTING", sub: "speed & uptime", detail: "Infrastructure reliability" },
        { label: "CONTENT", sub: "value & clarity", detail: "What you say and how" },
        { label: "SEO", sub: "discoverability", detail: "Being found by the right people" },
        { label: "UX", sub: "conversion", detail: "Turning visitors into clients" },
    ];
    return (
        <svg role="img" aria-label="Website as a business asset — five pillars" viewBox="0 0 500 280" width="100%" xmlns="http://www.w3.org/2000/svg">
            <title>Website as a Business Asset</title>
            <desc>Five pillars of an effective business website: domain, hosting, content, SEO, and UX combining to produce business results</desc>
            <rect width="500" height="280" fill="var(--card)" rx="4" />
            <text x="10" y="22" fill="var(--muted-foreground)" fontSize="7" fontFamily="var(--font-mono)" letterSpacing="0.08em">THE FIVE PILLARS OF AN EFFECTIVE BUSINESS WEBSITE</text>
            <line x1="10" y1="29" x2="490" y2="29" stroke="var(--border)" strokeWidth="0.5" />
            {pillars.map((p, i) => {
                const x = 10 + i * 94;
                const h = 100 + i * 16;
                const y = 180 - h;
                return (
                    <g key={p.label}>
                        <rect x={x} y={y} width="82" height={h} rx="2"
                            fill={i === 4 ? "color-mix(in oklab, var(--primary) 12%, var(--background))" : "var(--background)"}
                            stroke={i === 4 ? "var(--primary)" : "var(--border)"}
                            strokeWidth={i === 4 ? 1.5 : 1} />
                        <text x={x + 41} y={y + 20} textAnchor="middle" fill={i === 4 ? "var(--primary)" : "var(--foreground)"} fontSize="7.5" fontFamily="var(--font-mono)" letterSpacing="0.06em">{p.label}</text>
                        <text x={x + 41} y={y + 33} textAnchor="middle" fill="var(--muted-foreground)" fontSize="6" fontFamily="var(--font-mono)">{p.sub}</text>
                        <line x1={x + 10} y1={y + 42} x2={x + 72} y2={y + 42} stroke="var(--border)" strokeWidth="0.5" />
                        <text x={x + 41} y={y + 56} textAnchor="middle" fill="var(--muted-foreground)" fontSize="5.5" fontFamily="var(--font-mono)">{p.detail}</text>
                    </g>
                );
            })}
            {/* Result box */}
            <line x1="10" y1="190" x2="480" y2="190" stroke="var(--border)" strokeWidth="0.5" />
            <rect x="10" y="198" width="480" height="38" rx="2" fill="color-mix(in oklab, var(--primary) 8%, var(--background))" stroke="var(--primary)" strokeWidth="1" />
            <text x="250" y="214" textAnchor="middle" fill="var(--primary)" fontSize="8" fontFamily="var(--font-mono)" letterSpacing="0.06em">RESULT: A WEBSITE THAT FINDS, CONVINCES, AND CONVERTS</text>
            <text x="250" y="228" textAnchor="middle" fill="var(--muted-foreground)" fontSize="6.5" fontFamily="var(--font-mono)">weak in any pillar and the whole structure underperforms</text>
            <text x="10" y="274" fill="var(--muted-foreground)" fontSize="7" fontFamily="var(--font-mono)" letterSpacing="0.08em">WEBSITE AS BUSINESS ASSET — PILLAR FRAMEWORK</text>
        </svg>
    );
}
