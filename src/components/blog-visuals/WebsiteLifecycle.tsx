export default function WebsiteLifecycle() {
    const stages = [
        { label: "LAUNCH", sub: "Go-live milestone" },
        { label: "MONITOR", sub: "Uptime & performance" },
        { label: "UPDATE", sub: "CMS, plugins, content" },
        { label: "OPTIMISE", sub: "Speed, SEO, UX" },
        { label: "REVIEW", sub: "Goals vs results" },
    ];
    return (
        <svg role="img" aria-label="Website maintenance lifecycle diagram" viewBox="0 0 500 280" width="100%" xmlns="http://www.w3.org/2000/svg">
            <title>Website Maintenance Lifecycle</title>
            <desc>Five-stage continuous website maintenance cycle: launch, monitor, update, optimise, and review — forming an ongoing loop</desc>
            <rect width="500" height="280" fill="var(--card)" rx="4" />
            <text x="10" y="22" fill="var(--muted-foreground)" fontSize="7" fontFamily="var(--font-mono)" letterSpacing="0.08em">WEBSITE MAINTENANCE — CONTINUOUS LIFECYCLE</text>
            <line x1="10" y1="29" x2="490" y2="29" stroke="var(--border)" strokeWidth="0.5" />
            {stages.map((s, i) => {
                const x = 10 + i * 96;
                const isFirst = i === 0;
                return (
                    <g key={s.label}>
                        <rect x={x} y="38" width="84" height="60" rx="2"
                            fill={isFirst ? "color-mix(in oklab, var(--primary) 12%, var(--background))" : "var(--background)"}
                            stroke={isFirst ? "var(--primary)" : "var(--border)"}
                            strokeWidth={isFirst ? 1.5 : 1} />
                        <circle cx={x + 42} cy="55" r="10" fill="none" stroke={isFirst ? "var(--primary)" : "var(--border)"} strokeWidth="1" />
                        <text x={x + 42} y="59" textAnchor="middle" fill={isFirst ? "var(--primary)" : "var(--muted-foreground)"} fontSize="8" fontFamily="var(--font-mono)">{String(i + 1)}</text>
                        <text x={x + 42} y="78" textAnchor="middle" fill={isFirst ? "var(--primary)" : "var(--foreground)"} fontSize="7" fontFamily="var(--font-mono)" letterSpacing="0.04em">{s.label}</text>
                        <text x={x + 42} y="90" textAnchor="middle" fill="var(--muted-foreground)" fontSize="6" fontFamily="var(--font-mono)">{s.sub}</text>
                        {i < stages.length - 1 && (
                            <>
                                <line x1={x + 84} y1="68" x2={x + 92} y2="68" stroke="var(--border)" strokeWidth="1" />
                                <polygon points={`${x + 92},64 ${x + 96},68 ${x + 92},72`} fill="var(--border)" />
                            </>
                        )}
                    </g>
                );
            })}
            {/* Return arc */}
            <path d="M 490 68 Q 490 130 250 130 Q 10 130 10 68" fill="none" stroke="var(--primary)" strokeWidth="1" strokeDasharray="5 3" opacity="0.5" />
            <polygon points="12,64 10,72 18,70" fill="var(--primary)" opacity="0.5" />
            <text x="250" y="148" textAnchor="middle" fill="var(--primary)" fontSize="6.5" fontFamily="var(--font-mono)" opacity="0.7">continuous cycle — never finished</text>
            {/* Maintenance checklist */}
            <line x1="10" y1="162" x2="490" y2="162" stroke="var(--border)" strokeWidth="0.5" />
            <text x="10" y="177" fill="var(--muted-foreground)" fontSize="7" fontFamily="var(--font-mono)" letterSpacing="0.06em">ONGOING MAINTENANCE TASKS</text>
            {[
                ["Security patches", "Broken link audits", "Performance reviews"],
                ["Backup testing", "Content freshness", "SEO monitoring"],
                ["Plugin updates", "Analytics review", "Uptime checks"],
            ].map((row, ri) =>
                row.map((item, ci) => (
                    <g key={item}>
                        <circle cx={18 + ci * 160} cy={192 + ri * 22} r="3" fill="var(--primary)" opacity="0.8" />
                        <text x={26 + ci * 160} y={196 + ri * 22} fill="var(--foreground)" fontSize="7" fontFamily="var(--font-mono)">{item}</text>
                    </g>
                ))
            )}
            <text x="10" y="274" fill="var(--muted-foreground)" fontSize="7" fontFamily="var(--font-mono)" letterSpacing="0.08em">WEBSITE MAINTENANCE — CONTINUOUS LIFECYCLE</text>
        </svg>
    );
}
