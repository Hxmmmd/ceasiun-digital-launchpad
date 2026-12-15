export default function ThumbWebsiteAsAsset() {
    const tiers = [
        { label: "TRUST", w: 480, sub: "customers verify before they buy" },
        { label: "DISCOVERABILITY", w: 380, sub: "found in search, found on maps" },
        { label: "LEADS", w: 280, sub: "clear CTA, working contact forms" },
        { label: "REVENUE", w: 180, sub: "conversion, retention, growth" },
    ];
    return (
        <svg role="img" aria-label="Website as a business asset" viewBox="0 0 600 338" width="100%" xmlns="http://www.w3.org/2000/svg">
            <title>Website as Business Asset</title>
            <rect width="600" height="338" fill="var(--card)" rx="4" />
            <text x="16" y="26" fill="var(--muted-foreground)" fontSize="8" fontFamily="var(--font-mono)" letterSpacing="0.08em">WEBSITE DEVELOPMENT</text>
            <line x1="16" y1="34" x2="584" y2="34" stroke="var(--border)" strokeWidth="0.5" />
            <text x="300" y="78" textAnchor="middle" fill="var(--foreground)" fontSize="22" fontFamily="var(--font-mono)" letterSpacing="0.04em">YOUR WEBSITE IS AN ASSET</text>
            <text x="300" y="98" textAnchor="middle" fill="var(--muted-foreground)" fontSize="10" fontFamily="var(--font-mono)">Not a brochure — a digital foundation for growth</text>
            {tiers.map((tier, i) => {
                const x = (600 - tier.w) / 2;
                const y = 112 + i * 46;
                const isTop = i === 0;
                return (
                    <g key={tier.label}>
                        <rect x={x} y={y} width={tier.w} height="36" rx="2"
                            fill={isTop ? "color-mix(in oklab, var(--primary) 12%, var(--background))" : "var(--background)"}
                            stroke={isTop ? "var(--primary)" : "var(--border)"}
                            strokeWidth={isTop ? 1.5 : 1} />
                        <text x="300" y={y + 15} textAnchor="middle" fill={isTop ? "var(--primary)" : "var(--foreground)"} fontSize="10" fontFamily="var(--font-mono)" letterSpacing="0.06em">{tier.label}</text>
                        <text x="300" y={y + 29} textAnchor="middle" fill="var(--muted-foreground)" fontSize="7.5" fontFamily="var(--font-mono)">{tier.sub}</text>
                    </g>
                );
            })}
            <text x="16" y="330" fill="var(--muted-foreground)" fontSize="8" fontFamily="var(--font-mono)" letterSpacing="0.08em">WEBSITE DEVELOPMENT — BUSINESS ASSET VALUE</text>
        </svg>
    );
}
