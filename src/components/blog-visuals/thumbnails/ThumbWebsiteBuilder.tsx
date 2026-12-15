export default function ThumbWebsiteBuilder() {
    const rows = [
        { label: "Setup speed", builder: "Hours", custom: "Weeks" },
        { label: "Design freedom", builder: "Template-bound", custom: "Full control" },
        { label: "Functionality", builder: "Plugin marketplace", custom: "Built for you" },
        { label: "SEO ceiling", builder: "Limited", custom: "Unlimited" },
        { label: "Ownership", builder: "Platform holds data", custom: "You own it all" },
    ];
    return (
        <svg role="img" aria-label="Custom website vs website builder comparison" viewBox="0 0 600 338" width="100%" xmlns="http://www.w3.org/2000/svg">
            <title>Custom Website vs Website Builder</title>
            <rect width="600" height="338" fill="var(--card)" rx="4" />
            <text x="16" y="26" fill="var(--muted-foreground)" fontSize="8" fontFamily="var(--font-mono)" letterSpacing="0.08em">WEBSITE DEVELOPMENT</text>
            <line x1="16" y1="34" x2="584" y2="34" stroke="var(--border)" strokeWidth="0.5" />
            <text x="300" y="72" textAnchor="middle" fill="var(--foreground)" fontSize="20" fontFamily="var(--font-mono)" letterSpacing="0.04em">CUSTOM vs BUILDER</text>
            <text x="300" y="92" textAnchor="middle" fill="var(--muted-foreground)" fontSize="10" fontFamily="var(--font-mono)">Which is right for your business?</text>
            <text x="260" y="112" fill="var(--muted-foreground)" fontSize="8" fontFamily="var(--font-mono)" letterSpacing="0.06em">BUILDER</text>
            <text x="440" y="112" fill="var(--primary)" fontSize="8" fontFamily="var(--font-mono)" letterSpacing="0.06em">CUSTOM</text>
            <line x1="20" y1="118" x2="580" y2="118" stroke="var(--border)" strokeWidth="0.5" />
            {rows.map((row, i) => {
                const y = 126 + i * 36;
                return (
                    <g key={row.label}>
                        <rect x="20" y={y} width="560" height="28" rx="1"
                            fill={i % 2 === 0 ? "var(--background)" : "none"} stroke="none" />
                        <text x="22" y={y + 17} fill="var(--muted-foreground)" fontSize="8.5" fontFamily="var(--font-mono)">{row.label}</text>
                        <text x="260" y={y + 17} fill="var(--foreground)" fontSize="8.5" fontFamily="var(--font-mono)">{row.builder}</text>
                        <text x="440" y={y + 17} fill="var(--primary)" fontSize="8.5" fontFamily="var(--font-mono)">{row.custom}</text>
                    </g>
                );
            })}
            <line x1="20" y1="316" x2="580" y2="316" stroke="var(--border)" strokeWidth="0.5" />
            <text x="16" y="330" fill="var(--muted-foreground)" fontSize="8" fontFamily="var(--font-mono)" letterSpacing="0.08em">WEBSITE — BUILDER vs CUSTOM DECISION</text>
        </svg>
    );
}
