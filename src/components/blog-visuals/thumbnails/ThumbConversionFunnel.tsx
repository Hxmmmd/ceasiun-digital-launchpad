export default function ThumbConversionFunnel() {
    const stages = [
        { label: "VISITORS", w: 480, pct: "100%" },
        { label: "ENGAGED", w: 380, pct: "40%" },
        { label: "INTERESTED", w: 280, pct: "15%" },
        { label: "ENQUIRED", w: 180, pct: "5%" },
        { label: "CONVERTED", w: 100, pct: "2%" },
    ];
    return (
        <svg role="img" aria-label="Website conversion funnel" viewBox="0 0 600 338" width="100%" xmlns="http://www.w3.org/2000/svg">
            <title>Website Conversion Funnel</title>
            <rect width="600" height="338" fill="var(--card)" rx="4" />
            <text x="16" y="26" fill="var(--muted-foreground)" fontSize="8" fontFamily="var(--font-mono)" letterSpacing="0.08em">WEBSITE DEVELOPMENT — CONVERSION</text>
            <line x1="16" y1="34" x2="584" y2="34" stroke="var(--border)" strokeWidth="0.5" />
            <text x="300" y="78" textAnchor="middle" fill="var(--foreground)" fontSize="22" fontFamily="var(--font-mono)" letterSpacing="0.04em">CONVERSION FUNNEL</text>
            <text x="300" y="98" textAnchor="middle" fill="var(--muted-foreground)" fontSize="10" fontFamily="var(--font-mono)">Why isn't your website generating leads?</text>
            {stages.map((stage, i) => {
                const x = (600 - stage.w) / 2;
                const y = 112 + i * 38;
                const isLast = i === stages.length - 1;
                return (
                    <g key={stage.label}>
                        <rect x={x} y={y} width={stage.w} height="28" rx="1"
                            fill={isLast ? "color-mix(in oklab, var(--primary) 14%, var(--background))" : "var(--background)"}
                            stroke={isLast ? "var(--primary)" : "var(--border)"}
                            strokeWidth={isLast ? 1.5 : 1} />
                        <text x="300" y={y + 18} textAnchor="middle" fill={isLast ? "var(--primary)" : "var(--foreground)"} fontSize="9" fontFamily="var(--font-mono)" letterSpacing="0.06em">{stage.label}</text>
                        <text x={x + stage.w + 8} y={y + 18} fill="var(--muted-foreground)" fontSize="8" fontFamily="var(--font-mono)">{stage.pct}</text>
                    </g>
                );
            })}
            <text x="16" y="330" fill="var(--muted-foreground)" fontSize="8" fontFamily="var(--font-mono)" letterSpacing="0.08em">WEBSITE — CONVERSION FUNNEL ANALYSIS</text>
        </svg>
    );
}
