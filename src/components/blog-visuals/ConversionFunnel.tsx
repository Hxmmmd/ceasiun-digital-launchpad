export default function ConversionFunnel() {
    const stages = [
        { label: "WEBSITE TRAFFIC", issue: "No SEO = invisible", w: 460, pct: "100%", accent: false },
        { label: "ENGAGED VISITORS", issue: "Slow site = bounce", w: 380, pct: "72%", accent: false },
        { label: "LEAD ACTIONS", issue: "No CTA = no action", w: 280, pct: "18%", accent: false },
        { label: "QUALIFIED LEADS", issue: "No trust = no contact", w: 180, pct: "7%", accent: false },
        { label: "CLIENTS", issue: "No follow-up = lost deal", w: 100, pct: "2%", accent: true },
    ];
    return (
        <svg role="img" aria-label="Website conversion funnel with bottleneck labels" viewBox="0 0 500 280" width="100%" xmlns="http://www.w3.org/2000/svg">
            <title>Website Conversion Funnel</title>
            <desc>Narrowing conversion funnel from website traffic through engaged visitors, lead actions, qualified leads, to clients — with bottleneck causes at each stage</desc>
            <rect width="500" height="280" fill="var(--card)" rx="4" />
            <text x="10" y="22" fill="var(--muted-foreground)" fontSize="7" fontFamily="var(--font-mono)" letterSpacing="0.08em">WEBSITE CONVERSION FUNNEL — BOTTLENECK ANALYSIS</text>
            <line x1="10" y1="29" x2="490" y2="29" stroke="var(--border)" strokeWidth="0.5" />
            {stages.map((s, i) => {
                const y = 38 + i * 42;
                const x = 10 + (460 - s.w) / 2;
                return (
                    <g key={s.label}>
                        <rect x={x} y={y} width={s.w} height="34" rx="2"
                            fill={s.accent ? "color-mix(in oklab, var(--primary) 12%, var(--background))" : "var(--background)"}
                            stroke={s.accent ? "var(--primary)" : "var(--border)"}
                            strokeWidth={s.accent ? 1.5 : 1} />
                        <text x="250" y={y + 15} textAnchor="middle" fill={s.accent ? "var(--primary)" : "var(--foreground)"} fontSize="7.5" fontFamily="var(--font-mono)" letterSpacing="0.04em">{s.label}</text>
                        <text x="250" y={y + 27} textAnchor="middle" fill="var(--muted-foreground)" fontSize="6" fontFamily="var(--font-mono)">{s.issue}</text>
                        <text x={x + s.w + 8} y={y + 21} fill={s.accent ? "var(--primary)" : "var(--muted-foreground)"} fontSize="8" fontFamily="var(--font-mono)">{s.pct}</text>
                    </g>
                );
            })}
            <text x="10" y="274" fill="var(--muted-foreground)" fontSize="7" fontFamily="var(--font-mono)" letterSpacing="0.08em">WEBSITE CONVERSION FUNNEL</text>
        </svg>
    );
}
