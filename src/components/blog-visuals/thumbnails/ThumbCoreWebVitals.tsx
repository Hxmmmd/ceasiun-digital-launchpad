export default function ThumbCoreWebVitals() {
    const metrics = [
        { label: "LCP", sub: "Largest Contentful Paint", score: "GOOD", barH: 120, accent: true },
        { label: "INP", sub: "Interaction to Next Paint", score: "IMPROVE", barH: 80, accent: false },
        { label: "CLS", sub: "Cumulative Layout Shift", score: "GOOD", barH: 110, accent: false },
    ];
    return (
        <svg role="img" aria-label="Core Web Vitals — LCP, INP, CLS metrics" viewBox="0 0 600 338" width="100%" xmlns="http://www.w3.org/2000/svg">
            <title>Core Web Vitals</title>
            <rect width="600" height="338" fill="var(--card)" rx="4" />
            <text x="16" y="26" fill="var(--muted-foreground)" fontSize="8" fontFamily="var(--font-mono)" letterSpacing="0.08em">WEBSITE DEVELOPMENT — PERFORMANCE</text>
            <line x1="16" y1="34" x2="584" y2="34" stroke="var(--border)" strokeWidth="0.5" />
            <text x="300" y="80" textAnchor="middle" fill="var(--foreground)" fontSize="28" fontFamily="var(--font-mono)" letterSpacing="0.04em">CORE WEB VITALS</text>
            <text x="300" y="100" textAnchor="middle" fill="var(--muted-foreground)" fontSize="10" fontFamily="var(--font-mono)">Google's real-world performance metrics — ranking factors since 2021</text>
            {metrics.map((m, i) => {
                const cx = 150 + i * 150;
                const barY = 260 - m.barH;
                return (
                    <g key={m.label}>
                        <rect x={cx - 46} y={barY} width="92" height={m.barH} rx="2"
                            fill={m.accent ? "color-mix(in oklab, var(--primary) 12%, var(--background))" : "var(--background)"}
                            stroke={m.accent ? "var(--primary)" : "var(--border)"}
                            strokeWidth={m.accent ? 1.5 : 1} />
                        <text x={cx} y={barY + m.barH / 2 - 8} textAnchor="middle" fill={m.accent ? "var(--primary)" : "var(--foreground)"} fontSize="22" fontFamily="var(--font-mono)" letterSpacing="0.04em">{m.label}</text>
                        <text x={cx} y={barY + m.barH / 2 + 10} textAnchor="middle" fill="var(--muted-foreground)" fontSize="8" fontFamily="var(--font-mono)">{m.score}</text>
                        <text x={cx} y="285" textAnchor="middle" fill="var(--muted-foreground)" fontSize="7" fontFamily="var(--font-mono)">{m.sub}</text>
                    </g>
                );
            })}
            <text x="16" y="330" fill="var(--muted-foreground)" fontSize="8" fontFamily="var(--font-mono)" letterSpacing="0.08em">CORE WEB VITALS — GOOGLE RANKING METRICS</text>
        </svg>
    );
}
