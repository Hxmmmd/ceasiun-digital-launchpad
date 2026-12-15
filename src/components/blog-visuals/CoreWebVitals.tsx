export default function CoreWebVitals() {
    const metrics = [
        { key: "LCP", full: "Largest Contentful Paint", what: "Loading speed", good: "2.5 s", poor: "4.0 s", goodW: 100, poorW: 160 },
        { key: "INP", full: "Interaction to Next Paint", what: "Responsiveness", good: "200 ms", poor: "500 ms", goodW: 100, poorW: 160 },
        { key: "CLS", full: "Cumulative Layout Shift", what: "Visual stability", good: "0.1", poor: "0.25", goodW: 100, poorW: 160 },
    ];
    return (
        <svg role="img" aria-label="Core Web Vitals metrics diagram" viewBox="0 0 500 280" width="100%" xmlns="http://www.w3.org/2000/svg">
            <title>Core Web Vitals</title>
            <desc>Three Core Web Vitals — LCP, INP, CLS — with good and poor thresholds and their impact on search ranking</desc>
            <rect width="500" height="280" fill="var(--card)" rx="4" />
            <text x="10" y="22" fill="var(--muted-foreground)" fontSize="7" fontFamily="var(--font-mono)" letterSpacing="0.08em">GOOGLE RANKING SIGNALS — CORE WEB VITALS</text>
            <line x1="10" y1="29" x2="490" y2="29" stroke="var(--border)" strokeWidth="0.5" />
            {metrics.map((m, i) => {
                const y = 42 + i * 72;
                return (
                    <g key={m.key}>
                        <rect x="10" y={y} width="480" height="62" rx="2" fill="var(--background)" stroke="var(--border)" strokeWidth="1" />
                        <rect x="10" y={y} width="90" height="62" rx="2" fill="color-mix(in oklab, var(--primary) 12%, var(--background))" stroke="var(--primary)" strokeWidth="1.5" />
                        <text x="55" y={y + 24} textAnchor="middle" fill="var(--primary)" fontSize="16" fontFamily="var(--font-mono)" fontWeight="bold">{m.key}</text>
                        <text x="55" y={y + 38} textAnchor="middle" fill="var(--primary)" fontSize="6" fontFamily="var(--font-mono)" letterSpacing="0.04em">{m.what}</text>
                        <text x="110" y={y + 18} fill="var(--foreground)" fontSize="8" fontFamily="var(--font-mono)">{m.full}</text>
                        <text x="110" y={y + 33} fill="var(--muted-foreground)" fontSize="6.5" fontFamily="var(--font-mono)">Good threshold</text>
                        <rect x="200" y={y + 24} width="160" height="7" rx="1" fill="var(--background)" stroke="var(--border)" strokeWidth="0.5" />
                        <rect x="200" y={y + 24} width={m.goodW} height="7" rx="1" fill="var(--primary)" opacity="0.7" />
                        <text x="368" y={y + 32} fill="var(--primary)" fontSize="7" fontFamily="var(--font-mono)">≤ {m.good}</text>
                        <text x="110" y={y + 50} fill="var(--muted-foreground)" fontSize="6.5" fontFamily="var(--font-mono)">Poor threshold</text>
                        <rect x="200" y={y + 41} width="160" height="7" rx="1" fill="var(--background)" stroke="var(--border)" strokeWidth="0.5" />
                        <rect x="200" y={y + 41} width={m.poorW} height="7" rx="1" fill="var(--muted-foreground)" opacity="0.4" />
                        <text x="368" y={y + 49} fill="var(--muted-foreground)" fontSize="7" fontFamily="var(--font-mono)">&gt; {m.poor}</text>
                    </g>
                );
            })}
            <text x="10" y="274" fill="var(--muted-foreground)" fontSize="7" fontFamily="var(--font-mono)" letterSpacing="0.08em">CORE WEB VITALS — SEO RANKING FACTORS</text>
        </svg>
    );
}
