export default function AutomationComparison() {
    const criteria = [
        { label: "REPETITIVE", sub: "Same steps each time" },
        { label: "RULE-BASED", sub: "If X, then Y logic" },
        { label: "HIGH VOLUME", sub: "Meaningful staff time consumed" },
        { label: "ERROR-COSTLY", sub: "Mistakes create business risk" },
    ];
    const processes = [
        { label: "Lead & Enquiry Management", score: 4, note: "Start here — high volume, clear rules" },
        { label: "Client Onboarding", score: 4, note: "Same sequence every time" },
        { label: "Invoice Reminders", score: 3, note: "Date-driven, fully predictable" },
        { label: "Internal Approvals", score: 3, note: "Defined workflow, clear owners" },
        { label: "Reporting & Data Aggregation", score: 3, note: "Data is in systems already" },
    ];
    return (
        <svg role="img" aria-label="Automation prioritization framework" viewBox="0 0 500 300" width="100%" xmlns="http://www.w3.org/2000/svg">
            <title>Which Processes to Automate First</title>
            <desc>Four criteria for identifying good automation targets, plus the top five business processes that typically qualify first</desc>
            <rect width="500" height="300" fill="var(--card)" rx="4" />
            <text x="10" y="22" fill="var(--muted-foreground)" fontSize="7" fontFamily="var(--font-mono)" letterSpacing="0.08em">AUTOMATION PRIORITISATION FRAMEWORK</text>
            <line x1="10" y1="29" x2="490" y2="29" stroke="var(--border)" strokeWidth="0.5" />
            <text x="10" y="44" fill="var(--muted-foreground)" fontSize="6.5" fontFamily="var(--font-mono)" letterSpacing="0.06em">AUTOMATION CRITERIA</text>
            {criteria.map((c, i) => (
                <g key={c.label}>
                    <rect x={10 + i * 120} y="50" width="112" height="40" rx="2"
                        fill={i === 0 ? "color-mix(in oklab, var(--primary) 12%, var(--background))" : "var(--background)"}
                        stroke={i === 0 ? "var(--primary)" : "var(--border)"}
                        strokeWidth={i === 0 ? 1.5 : 1} />
                    <text x={10 + i * 120 + 56} y="66" textAnchor="middle" fill={i === 0 ? "var(--primary)" : "var(--foreground)"} fontSize="7" fontFamily="var(--font-mono)" letterSpacing="0.04em">{c.label}</text>
                    <text x={10 + i * 120 + 56} y="81" textAnchor="middle" fill="var(--muted-foreground)" fontSize="6" fontFamily="var(--font-mono)">{c.sub}</text>
                </g>
            ))}
            <line x1="10" y1="104" x2="490" y2="104" stroke="var(--border)" strokeWidth="0.5" />
            <text x="10" y="118" fill="var(--muted-foreground)" fontSize="6.5" fontFamily="var(--font-mono)" letterSpacing="0.06em">TOP AUTOMATION CANDIDATES</text>
            <text x="440" y="118" fill="var(--muted-foreground)" fontSize="6.5" fontFamily="var(--font-mono)" letterSpacing="0.04em">CRITERIA MET</text>
            {processes.map((p, i) => {
                const y = 126 + i * 30;
                return (
                    <g key={p.label}>
                        <rect x="10" y={y} width="490" height="24" rx="1" fill={i % 2 === 0 ? "var(--background)" : "none"} stroke="none" />
                        <text x="10" y={y + 15} fill="var(--foreground)" fontSize="7.5" fontFamily="var(--font-mono)">{p.label}</text>
                        <text x="230" y={y + 15} fill="var(--muted-foreground)" fontSize="6.5" fontFamily="var(--font-mono)">{p.note}</text>
                        {Array.from({ length: 4 }).map((_, si) => (
                            <circle key={si} cx={443 + si * 12} cy={y + 11} r="4"
                                fill={si < p.score ? "var(--primary)" : "none"}
                                stroke="var(--border)" strokeWidth="0.75"
                                opacity={si < p.score ? 0.8 : 0.4} />
                        ))}
                    </g>
                );
            })}
            <text x="10" y="291" fill="var(--muted-foreground)" fontSize="7" fontFamily="var(--font-mono)" letterSpacing="0.08em">AUTOMATION PRIORITISATION — WHICH PROCESS FIRST</text>
        </svg>
    );
}
