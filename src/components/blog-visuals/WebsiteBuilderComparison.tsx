export default function WebsiteBuilderComparison() {
    const rows = [
        { label: "Setup Speed", builder: "Hours", custom: "Weeks" },
        { label: "Cost", builder: "Low monthly fee", custom: "Upfront investment" },
        { label: "Design Freedom", builder: "Template-constrained", custom: "Full control" },
        { label: "Functionality", builder: "Plugin marketplace", custom: "Built for your needs" },
        { label: "Performance ceiling", builder: "Platform-limited", custom: "Fully optimisable" },
        { label: "SEO control", builder: "Basic / limited", custom: "Full technical SEO" },
        { label: "Data ownership", builder: "Platform holds data", custom: "You own everything" },
        { label: "Scales to complex", builder: "No", custom: "Yes" },
    ];
    return (
        <svg role="img" aria-label="Website builder versus custom website comparison" viewBox="0 0 500 280" width="100%" xmlns="http://www.w3.org/2000/svg">
            <title>Custom Website vs Website Builder</title>
            <desc>Row-by-row comparison of website builder platforms versus custom-built websites across setup speed, cost, design, functionality, SEO, and ownership</desc>
            <rect width="500" height="280" fill="var(--card)" rx="4" />
            <text x="10" y="22" fill="var(--muted-foreground)" fontSize="7" fontFamily="var(--font-mono)" letterSpacing="0.08em">WEBSITE BUILDER vs CUSTOM DEVELOPMENT</text>
            <line x1="10" y1="29" x2="490" y2="29" stroke="var(--border)" strokeWidth="0.5" />
            {/* Headers */}
            <text x="150" y="44" fill="var(--muted-foreground)" fontSize="7" fontFamily="var(--font-mono)" letterSpacing="0.06em">WEBSITE BUILDER</text>
            <text x="345" y="44" fill="var(--primary)" fontSize="7" fontFamily="var(--font-mono)" letterSpacing="0.06em">CUSTOM WEBSITE</text>
            <line x1="10" y1="48" x2="490" y2="48" stroke="var(--border)" strokeWidth="0.5" />
            {rows.map((row, i) => {
                const y = 56 + i * 26;
                const isCustomBetter = i > 1;
                return (
                    <g key={row.label}>
                        <rect x="10" y={y} width="490" height="20" rx="1"
                            fill={i % 2 === 0 ? "var(--background)" : "none"} stroke="none" />
                        <text x="12" y={y + 13} fill="var(--muted-foreground)" fontSize="6.5" fontFamily="var(--font-mono)">{row.label}</text>
                        <text x="150" y={y + 13} fill={isCustomBetter ? "var(--muted-foreground)" : "var(--foreground)"} fontSize="7" fontFamily="var(--font-mono)">{row.builder}</text>
                        <text x="345" y={y + 13} fill={isCustomBetter ? "var(--primary)" : "var(--muted-foreground)"} fontSize="7" fontFamily="var(--font-mono)">{row.custom}</text>
                    </g>
                );
            })}
            {/* Summary */}
            <line x1="10" y1="268" x2="490" y2="268" stroke="var(--border)" strokeWidth="0.5" />
            <text x="10" y="274" fill="var(--muted-foreground)" fontSize="7" fontFamily="var(--font-mono)" letterSpacing="0.08em">WEBSITE BUILDER vs CUSTOM — DECISION FRAMEWORK</text>
        </svg>
    );
}
