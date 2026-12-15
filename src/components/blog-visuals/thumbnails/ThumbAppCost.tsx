export default function ThumbAppCost() {
    const drivers = [
        { label: "Feature scope", bar: 280 },
        { label: "Platform (iOS + Android)", bar: 200 },
        { label: "Design complexity", bar: 180 },
        { label: "Backend / API", bar: 240 },
        { label: "Team experience", bar: 160 },
    ];
    return (
        <svg role="img" aria-label="Mobile app development cost breakdown" viewBox="0 0 600 338" width="100%" xmlns="http://www.w3.org/2000/svg">
            <title>App Development Cost</title>
            <rect width="600" height="338" fill="var(--card)" rx="4" />
            <text x="16" y="26" fill="var(--muted-foreground)" fontSize="8" fontFamily="var(--font-mono)" letterSpacing="0.08em">APP DEVELOPMENT — COST</text>
            <line x1="16" y1="34" x2="584" y2="34" stroke="var(--border)" strokeWidth="0.5" />
            <text x="300" y="78" textAnchor="middle" fill="var(--foreground)" fontSize="22" fontFamily="var(--font-mono)" letterSpacing="0.04em">APP DEVELOPMENT COST</text>
            <text x="300" y="98" textAnchor="middle" fill="var(--muted-foreground)" fontSize="10" fontFamily="var(--font-mono)">What drives the price — a realistic breakdown</text>
            {drivers.map((d, i) => {
                const y = 116 + i * 38;
                const isFirst = i === 0;
                return (
                    <g key={d.label}>
                        <text x="20" y={y + 16} fill="var(--muted-foreground)" fontSize="8.5" fontFamily="var(--font-mono)">{d.label}</text>
                        <rect x="220" y={y} width={d.bar} height="22" rx="1"
                            fill={isFirst ? "color-mix(in oklab, var(--primary) 14%, var(--background))" : "var(--background)"}
                            stroke={isFirst ? "var(--primary)" : "var(--border)"}
                            strokeWidth={isFirst ? 1.5 : 1} />
                        <text x={220 + d.bar + 8} y={y + 15} fill="var(--muted-foreground)" fontSize="8" fontFamily="var(--font-mono)">{["HIGH", "MED", "MED", "HIGH", "VAR"][i]}</text>
                    </g>
                );
            })}
            <line x1="16" y1="314" x2="584" y2="314" stroke="var(--border)" strokeWidth="0.5" />
            <text x="300" y="326" textAnchor="middle" fill="var(--muted-foreground)" fontSize="8" fontFamily="var(--font-mono)">MVP · Standard · Complex · Enterprise — 4 price tiers</text>
            <text x="16" y="330" fill="var(--muted-foreground)" fontSize="8" fontFamily="var(--font-mono)" letterSpacing="0.08em" dy="6">APP DEVELOPMENT — COST DRIVERS</text>
        </svg>
    );
}
