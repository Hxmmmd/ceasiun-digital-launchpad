export default function PerformanceConversionVisual() {
    const cwvMetrics = [
        { label: "LCP", before: 72, after: 95, unit: "score" },
        { label: "FID", before: 58, after: 92, unit: "score" },
        { label: "CLS", before: 45, after: 88, unit: "score" },
        { label: "TTFB", before: 50, after: 90, unit: "score" },
    ];

    const funnelStages = [
        { label: "Sessions", w: 300, pct: "100%" },
        { label: "Engaged", w: 240, pct: "80%" },
        { label: "Intent", w: 170, pct: "57%" },
        { label: "Converted", w: 110, pct: "37%" },
    ];

    return (
        <svg
            role="img"
            aria-label="Core Web Vitals improvement and conversion funnel diagram"
            viewBox="0 0 500 300"
            width="100%"
            xmlns="http://www.w3.org/2000/svg"
        >
            <title>Performance & Conversion Rate Optimization</title>
            <desc>Before and after Core Web Vitals gauge bars and a conversion funnel</desc>

            <rect width="500" height="300" fill="var(--card)" rx="4" />

            {/* CWV section */}
            <text x="10" y="22" fill="var(--muted-foreground)" fontSize="7" fontFamily="var(--font-mono)" letterSpacing="0.08em">CORE WEB VITALS</text>
            <line x1="10" y1="29" x2="265" y2="29" stroke="var(--border)" strokeWidth="0.5" />

            {/* Legend */}
            <rect x="10" y="34" width="10" height="6" rx="1" fill="var(--border)" opacity="0.5" />
            <text x="24" y="41" fill="var(--muted-foreground)" fontSize="6" fontFamily="var(--font-mono)">Before</text>
            <rect x="70" y="34" width="10" height="6" rx="1" fill="var(--primary)" opacity="0.8" />
            <text x="84" y="41" fill="var(--muted-foreground)" fontSize="6" fontFamily="var(--font-mono)">After</text>

            {cwvMetrics.map((m, i) => {
                const y = 52 + i * 46;
                const barW = 200;
                return (
                    <g key={m.label}>
                        <text x="10" y={y + 7} fill="var(--muted-foreground)" fontSize="7" fontFamily="var(--font-mono)">{m.label}</text>

                        {/* Before bar */}
                        <rect x="40" y={y} width={barW} height="10" rx="1" fill="var(--background)" stroke="var(--border)" strokeWidth="0.5" />
                        <rect x="40" y={y} width={(m.before / 100) * barW} height="10" rx="1" fill="var(--border)" opacity="0.5" />
                        <text x={42 + (m.before / 100) * barW} y={y + 8} fill="var(--muted-foreground)" fontSize="6" fontFamily="var(--font-mono)">{m.before}</text>

                        {/* After bar */}
                        <rect x="40" y={y + 14} width={barW} height="10" rx="1" fill="var(--background)" stroke="var(--border)" strokeWidth="0.5" />
                        <rect x="40" y={y + 14} width={(m.after / 100) * barW} height="10" rx="1" fill="var(--primary)" opacity="0.8" />
                        <text x={42 + (m.after / 100) * barW} y={y + 22} fill="var(--primary)" fontSize="6" fontFamily="var(--font-mono)">{m.after}</text>
                    </g>
                );
            })}

            {/* Divider */}
            <line x1="275" y1="10" x2="275" y2="290" stroke="var(--border)" strokeWidth="0.5" />

            {/* Conversion funnel section */}
            <text x="285" y="22" fill="var(--muted-foreground)" fontSize="7" fontFamily="var(--font-mono)" letterSpacing="0.08em">CONVERSION FUNNEL</text>
            <line x1="285" y1="29" x2="490" y2="29" stroke="var(--border)" strokeWidth="0.5" />

            {funnelStages.map((stage, i) => {
                const y = 42 + i * 54;
                const x = 285 + (300 - stage.w) / 2;
                return (
                    <g key={stage.label}>
                        <rect
                            x={x}
                            y={y}
                            width={stage.w}
                            height="36"
                            rx="2"
                            fill={i === funnelStages.length - 1 ? "color-mix(in oklab, var(--primary) 20%, var(--background))" : "var(--background)"}
                            stroke={i === funnelStages.length - 1 ? "var(--primary)" : "var(--border)"}
                            strokeWidth={i === funnelStages.length - 1 ? 1.5 : 1}
                        />
                        <text x={285 + 150} y={y + 15} textAnchor="middle" fill={i === funnelStages.length - 1 ? "var(--primary)" : "var(--foreground)"} fontSize="8" fontFamily="var(--font-mono)">{stage.label}</text>
                        <text x={285 + 150} y={y + 28} textAnchor="middle" fill="var(--muted-foreground)" fontSize="6.5" fontFamily="var(--font-mono)">{stage.pct}</text>
                        {i < funnelStages.length - 1 && (
                            <polygon
                                points={`${285 + 145},${y + 36} ${285 + 150},${y + 44} ${285 + 155},${y + 36}`}
                                fill="var(--border)"
                            />
                        )}
                    </g>
                );
            })}
        </svg>
    );
}
