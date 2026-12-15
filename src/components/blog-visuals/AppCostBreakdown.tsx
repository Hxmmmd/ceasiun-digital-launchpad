export default function AppCostBreakdown() {
    const drivers = [
        { label: "SCOPE & FEATURES", detail: "Number of screens, integrations, real-time features", impact: 460 },
        { label: "PLATFORM CHOICE", detail: "One platform vs iOS + Android, React Native vs native", impact: 320 },
        { label: "DESIGN QUALITY", detail: "Standard UI vs custom animations and brand interactions", impact: 260 },
        { label: "BACKEND", detail: "No backend vs simple API vs real-time multi-user data layer", impact: 380 },
        { label: "TEAM LOCATION", detail: "UK/US senior agency vs regional team vs offshore freelancer", impact: 300 },
    ];
    const tiers = [
        { label: "Simple MVP", sub: "1 platform, 5-8 screens" },
        { label: "Standard App", sub: "Both platforms, accounts, DB" },
        { label: "Complex App", sub: "Payments, real-time, admin" },
        { label: "Platform Product", sub: "Full software investment" },
    ];
    return (
        <svg role="img" aria-label="Mobile app development cost breakdown" viewBox="0 0 500 300" width="100%" xmlns="http://www.w3.org/2000/svg">
            <title>Mobile App Development Cost</title>
            <desc>Five primary cost drivers for mobile app development with relative impact, plus project tier definitions</desc>
            <rect width="500" height="300" fill="var(--card)" rx="4" />
            <text x="10" y="22" fill="var(--muted-foreground)" fontSize="7" fontFamily="var(--font-mono)" letterSpacing="0.08em">MOBILE APP DEVELOPMENT — COST DRIVERS</text>
            <line x1="10" y1="29" x2="490" y2="29" stroke="var(--border)" strokeWidth="0.5" />
            {drivers.map((d, i) => {
                const y = 38 + i * 36;
                const isTop = i === 0 || i === 3;
                return (
                    <g key={d.label}>
                        <text x="10" y={y + 14} fill={isTop ? "var(--foreground)" : "var(--muted-foreground)"} fontSize="7" fontFamily="var(--font-mono)" letterSpacing="0.04em">{d.label}</text>
                        <text x="10" y={y + 26} fill="var(--muted-foreground)" fontSize="6" fontFamily="var(--font-mono)">{d.detail}</text>
                        <rect x="230" y={y + 4} width="260" height="10" rx="1" fill="var(--background)" stroke="var(--border)" strokeWidth="0.5" />
                        <rect x="230" y={y + 4} width={d.impact * 260 / 460} height="10" rx="1"
                            fill={isTop ? "var(--primary)" : "var(--muted-foreground)"}
                            opacity={isTop ? 0.8 : 0.4} />
                        <text x={234 + d.impact * 260 / 460} y={y + 12} fill="var(--muted-foreground)" fontSize="6" fontFamily="var(--font-mono)">{Math.round(d.impact / 46 * 10) / 10}x</text>
                    </g>
                );
            })}
            <line x1="10" y1="220" x2="490" y2="220" stroke="var(--border)" strokeWidth="0.5" />
            <text x="10" y="234" fill="var(--muted-foreground)" fontSize="7" fontFamily="var(--font-mono)" letterSpacing="0.06em">PROJECT TIERS</text>
            {tiers.map((t, i) => (
                <g key={t.label}>
                    <rect x={10 + i * 120} y="240" width="112" height="36" rx="2"
                        fill={i === 1 ? "color-mix(in oklab, var(--primary) 12%, var(--background))" : "var(--background)"}
                        stroke={i === 1 ? "var(--primary)" : "var(--border)"}
                        strokeWidth={i === 1 ? 1.5 : 1} />
                    <text x={10 + i * 120 + 56} y="255" textAnchor="middle" fill={i === 1 ? "var(--primary)" : "var(--foreground)"} fontSize="7" fontFamily="var(--font-mono)">{t.label}</text>
                    <text x={10 + i * 120 + 56} y="268" textAnchor="middle" fill="var(--muted-foreground)" fontSize="6" fontFamily="var(--font-mono)">{t.sub}</text>
                </g>
            ))}
            <text x="10" y="291" fill="var(--muted-foreground)" fontSize="7" fontFamily="var(--font-mono)" letterSpacing="0.08em">MOBILE APP DEVELOPMENT — COST FRAMEWORK</text>
        </svg>
    );
}
