export default function ThumbAgencySelection() {
    const criteria = ["Portfolio quality", "Scope clarity", "Communication", "Technology", "Team experience", "Timeline honesty", "Price vs value"];
    return (
        <svg role="img" aria-label="How to choose a web development company" viewBox="0 0 600 338" width="100%" xmlns="http://www.w3.org/2000/svg">
            <title>Agency Selection Framework</title>
            <rect width="600" height="338" fill="var(--card)" rx="4" />
            <text x="16" y="26" fill="var(--muted-foreground)" fontSize="8" fontFamily="var(--font-mono)" letterSpacing="0.08em">WEBSITE DEVELOPMENT — AGENCY SELECTION</text>
            <line x1="16" y1="34" x2="584" y2="34" stroke="var(--border)" strokeWidth="0.5" />
            <text x="300" y="72" textAnchor="middle" fill="var(--foreground)" fontSize="20" fontFamily="var(--font-mono)" letterSpacing="0.04em">HOW TO CHOOSE AN AGENCY</text>
            <text x="300" y="92" textAnchor="middle" fill="var(--muted-foreground)" fontSize="10" fontFamily="var(--font-mono)">7 criteria before you commit</text>
            {criteria.map((c, i) => {
                const y = 108 + i * 30;
                const isFirst = i === 0;
                return (
                    <g key={c}>
                        <rect x="60" y={y} width="480" height="22" rx="1"
                            fill={isFirst ? "color-mix(in oklab, var(--primary) 10%, var(--background))" : "var(--background)"}
                            stroke={isFirst ? "var(--primary)" : "var(--border)"}
                            strokeWidth={isFirst ? 1.5 : 1} />
                        <text x="72" y={y + 15} fill="var(--muted-foreground)" fontSize="8" fontFamily="var(--font-mono)">{String(i + 1).padStart(2, "0")}</text>
                        <text x="92" y={y + 15} fill={isFirst ? "var(--primary)" : "var(--foreground)"} fontSize="9" fontFamily="var(--font-mono)">{c}</text>
                        <text x="520" y={y + 15} textAnchor="middle" fill="var(--muted-foreground)" fontSize="7" fontFamily="var(--font-mono)">{["CRITICAL", "CRITICAL", "CRITICAL", "IMPORTANT", "IMPORTANT", "IMPORTANT", "CONSIDER"][i]}</text>
                    </g>
                );
            })}
            <text x="16" y="330" fill="var(--muted-foreground)" fontSize="8" fontFamily="var(--font-mono)" letterSpacing="0.08em">WEB DEVELOPMENT — AGENCY SELECTION</text>
        </svg>
    );
}
