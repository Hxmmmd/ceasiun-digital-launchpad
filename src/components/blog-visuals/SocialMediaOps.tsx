export default function SocialMediaOps() {
    const ops = [
        { label: "STRATEGY", sub: "Goals, audience, tone, platform mix" },
        { label: "CALENDAR", sub: "Content planning, themes, campaigns" },
        { label: "CREATION", sub: "Captions, reels, graphics, carousels" },
        { label: "PUBLISHING", sub: "Scheduled posting across platforms" },
        { label: "ENGAGEMENT", sub: "Replies, comments, inbox management" },
        { label: "MONITORING", sub: "Analytics, reach, follower growth" },
    ];
    return (
        <svg role="img" aria-label="Social media management operations diagram" viewBox="0 0 500 280" width="100%" xmlns="http://www.w3.org/2000/svg">
            <title>Social Media Management Operations</title>
            <desc>Six operational components of social media management — strategy through monitoring — forming a continuous brand operations cycle</desc>
            <rect width="500" height="280" fill="var(--card)" rx="4" />
            <text x="10" y="22" fill="var(--muted-foreground)" fontSize="7" fontFamily="var(--font-mono)" letterSpacing="0.08em">SOCIAL MEDIA MANAGEMENT — OPERATIONS BREAKDOWN</text>
            <line x1="10" y1="29" x2="490" y2="29" stroke="var(--border)" strokeWidth="0.5" />
            {ops.map((op, i) => {
                const col = i % 3;
                const row = Math.floor(i / 3);
                const x = 10 + col * 162;
                const y = 38 + row * 100;
                const isAccent = i === 0;
                return (
                    <g key={op.label}>
                        <rect x={x} y={y} width="150" height="84" rx="2"
                            fill={isAccent ? "color-mix(in oklab, var(--primary) 12%, var(--background))" : "var(--background)"}
                            stroke={isAccent ? "var(--primary)" : "var(--border)"}
                            strokeWidth={isAccent ? 1.5 : 1} />
                        <text x={x + 12} y={y + 24} fill={isAccent ? "var(--primary)" : "var(--foreground)"} fontSize="8" fontFamily="var(--font-mono)" letterSpacing="0.06em">{op.label}</text>
                        <line x1={x + 10} y1={y + 32} x2={x + 140} y2={y + 32} stroke={isAccent ? "var(--primary)" : "var(--border)"} strokeWidth="0.5" />
                        <text x={x + 12} y={y + 48} fill="var(--muted-foreground)" fontSize="6.5" fontFamily="var(--font-mono)">{op.sub.split(", ")[0] + ","}</text>
                        <text x={x + 12} y={y + 61} fill="var(--muted-foreground)" fontSize="6.5" fontFamily="var(--font-mono)">{op.sub.split(", ").slice(1).join(", ")}</text>
                        <circle cx={x + 136} cy={y + 16} r="5"
                            fill={isAccent ? "var(--primary)" : "none"}
                            stroke={isAccent ? "var(--primary)" : "var(--border)"}
                            strokeWidth="1" />
                        <text x={x + 136} y={y + 20} textAnchor="middle" fill={isAccent ? "var(--card)" : "var(--muted-foreground)"} fontSize="6" fontFamily="var(--font-mono)">{String(i + 1)}</text>
                        {/* connector to next in row */}
                        {col < 2 && (
                            <>
                                <line x1={x + 150} y1={y + 42} x2={x + 158} y2={y + 42} stroke="var(--border)" strokeWidth="0.75" />
                                <polygon points={`${x + 158},39 ${x + 162},42 ${x + 158},45`} fill="var(--border)" />
                            </>
                        )}
                    </g>
                );
            })}
            <text x="10" y="274" fill="var(--muted-foreground)" fontSize="7" fontFamily="var(--font-mono)" letterSpacing="0.08em">SOCIAL MEDIA MANAGEMENT — BRAND OPERATIONS</text>
        </svg>
    );
}
