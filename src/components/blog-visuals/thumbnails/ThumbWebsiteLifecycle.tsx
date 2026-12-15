export default function ThumbWebsiteLifecycle() {
    const stages = ["PLAN", "DESIGN", "BUILD", "LAUNCH", "MAINTAIN"];
    return (
        <svg role="img" aria-label="Website lifecycle from plan to maintain" viewBox="0 0 600 338" width="100%" xmlns="http://www.w3.org/2000/svg">
            <title>Website Lifecycle</title>
            <rect width="600" height="338" fill="var(--card)" rx="4" />
            <text x="16" y="26" fill="var(--muted-foreground)" fontSize="8" fontFamily="var(--font-mono)" letterSpacing="0.08em">WEBSITE MANAGEMENT</text>
            <line x1="16" y1="34" x2="584" y2="34" stroke="var(--border)" strokeWidth="0.5" />
            <text x="300" y="78" textAnchor="middle" fill="var(--foreground)" fontSize="22" fontFamily="var(--font-mono)" letterSpacing="0.04em">WEBSITE LIFECYCLE</text>
            <text x="300" y="98" textAnchor="middle" fill="var(--muted-foreground)" fontSize="10" fontFamily="var(--font-mono)">Launch is a milestone, not the finish line</text>
            {stages.map((stage, i) => {
                const x = 40 + i * 106;
                const isLast = i === stages.length - 1;
                return (
                    <g key={stage}>
                        <rect x={x} y="118" width="90" height="90" rx="2"
                            fill={isLast ? "color-mix(in oklab, var(--primary) 12%, var(--background))" : "var(--background)"}
                            stroke={isLast ? "var(--primary)" : "var(--border)"}
                            strokeWidth={isLast ? 1.5 : 1} />
                        <text x={x + 45} y="155" textAnchor="middle" fill={isLast ? "var(--primary)" : "var(--foreground)"} fontSize="10" fontFamily="var(--font-mono)" letterSpacing="0.06em">{stage}</text>
                        {!isLast && (
                            <>
                                <line x1={x + 90} y1="163" x2={x + 104} y2="163" stroke="var(--border)" strokeWidth="1" />
                                <polygon points={`${x + 100},159 ${x + 106},163 ${x + 100},167`} fill="var(--border)" />
                            </>
                        )}
                    </g>
                );
            })}
            {/* Return arc */}
            <path d="M 572 163 Q 572 248 300 248 Q 28 248 28 163" fill="none" stroke="var(--primary)" strokeWidth="1" strokeDasharray="5 3" opacity="0.5" />
            <polygon points="30,167 28,159 36,163" fill="var(--primary)" opacity="0.5" />
            <text x="300" y="264" textAnchor="middle" fill="var(--muted-foreground)" fontSize="8" fontFamily="var(--font-mono)" opacity="0.7">ongoing improvement cycle</text>
            {/* maintenance items */}
            <line x1="16" y1="280" x2="584" y2="280" stroke="var(--border)" strokeWidth="0.5" />
            <text x="300" y="296" textAnchor="middle" fill="var(--muted-foreground)" fontSize="8" fontFamily="var(--font-mono)">updates · backups · security · performance · content · analytics</text>
            <text x="16" y="330" fill="var(--muted-foreground)" fontSize="8" fontFamily="var(--font-mono)" letterSpacing="0.08em">WEBSITE MANAGEMENT — LIFECYCLE</text>
        </svg>
    );
}
