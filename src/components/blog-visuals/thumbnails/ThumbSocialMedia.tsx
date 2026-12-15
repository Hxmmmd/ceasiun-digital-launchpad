export default function ThumbSocialMedia() {
    const tasks = ["STRATEGY", "CONTENT", "GRAPHICS", "PUBLISH", "ENGAGE", "MONITOR"];
    return (
        <svg role="img" aria-label="Social media management brand operations" viewBox="0 0 600 338" width="100%" xmlns="http://www.w3.org/2000/svg">
            <title>Social Media Management</title>
            <rect width="600" height="338" fill="var(--card)" rx="4" />
            <text x="16" y="26" fill="var(--muted-foreground)" fontSize="8" fontFamily="var(--font-mono)" letterSpacing="0.08em">SOCIAL MEDIA MANAGEMENT</text>
            <line x1="16" y1="34" x2="584" y2="34" stroke="var(--border)" strokeWidth="0.5" />
            <text x="300" y="78" textAnchor="middle" fill="var(--foreground)" fontSize="22" fontFamily="var(--font-mono)" letterSpacing="0.04em">SOCIAL MEDIA OPS</text>
            <text x="300" y="98" textAnchor="middle" fill="var(--muted-foreground)" fontSize="10" fontFamily="var(--font-mono)">More than posting — it is brand operations</text>
            {tasks.map((task, i) => {
                const col = i % 3;
                const row = Math.floor(i / 3);
                const x = 60 + col * 165;
                const y = 116 + row * 90;
                const isFirst = i === 0;
                return (
                    <g key={task}>
                        <rect x={x} y={y} width="150" height="72" rx="2"
                            fill={isFirst ? "color-mix(in oklab, var(--primary) 12%, var(--background))" : "var(--background)"}
                            stroke={isFirst ? "var(--primary)" : "var(--border)"}
                            strokeWidth={isFirst ? 1.5 : 1} />
                        <circle cx={x + 20} cy={y + 22} r="6" fill={isFirst ? "var(--primary)" : "var(--border)"} />
                        <text x={x + 75} y={y + 36} textAnchor="middle" fill={isFirst ? "var(--primary)" : "var(--foreground)"} fontSize="10" fontFamily="var(--font-mono)" letterSpacing="0.06em">{task}</text>
                        <text x={x + 75} y={y + 54} textAnchor="middle" fill="var(--muted-foreground)" fontSize="7" fontFamily="var(--font-mono)">{["calendar & goals", "captions + reels", "visuals & templates", "schedule + post", "comments + DMs", "analytics & KPIs"][i]}</text>
                    </g>
                );
            })}
            <text x="16" y="330" fill="var(--muted-foreground)" fontSize="8" fontFamily="var(--font-mono)" letterSpacing="0.08em">SOCIAL MEDIA — BRAND OPERATIONS</text>
        </svg>
    );
}
