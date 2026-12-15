export default function ThumbAutomationComparison() {
    const processes = ["Lead enquiry management", "Client onboarding", "Invoice reminders", "Internal approvals", "Data reporting"];
    return (
        <svg role="img" aria-label="Which business processes to automate first" viewBox="0 0 600 338" width="100%" xmlns="http://www.w3.org/2000/svg">
            <title>Automation Priority Framework</title>
            <rect width="600" height="338" fill="var(--card)" rx="4" />
            <text x="16" y="26" fill="var(--muted-foreground)" fontSize="8" fontFamily="var(--font-mono)" letterSpacing="0.08em">AI / AUTOMATION — PRIORITY</text>
            <line x1="16" y1="34" x2="584" y2="34" stroke="var(--border)" strokeWidth="0.5" />
            <text x="300" y="72" textAnchor="middle" fill="var(--foreground)" fontSize="20" fontFamily="var(--font-mono)" letterSpacing="0.04em">AUTOMATE FIRST</text>
            <text x="300" y="92" textAnchor="middle" fill="var(--muted-foreground)" fontSize="10" fontFamily="var(--font-mono)">The 4 criteria for a good automation target</text>
            {/* Criteria boxes */}
            {["REPETITIVE", "RULE-BASED", "HIGH VOLUME", "ERROR-COSTLY"].map((c, i) => (
                <g key={c}>
                    <rect x={20 + i * 142} y="104" width="130" height="36" rx="2"
                        fill={i === 0 ? "color-mix(in oklab, var(--primary) 12%, var(--background))" : "var(--background)"}
                        stroke={i === 0 ? "var(--primary)" : "var(--border)"}
                        strokeWidth={i === 0 ? 1.5 : 1} />
                    <text x={85 + i * 142} y="126" textAnchor="middle" fill={i === 0 ? "var(--primary)" : "var(--foreground)"} fontSize="9" fontFamily="var(--font-mono)" letterSpacing="0.06em">{c}</text>
                </g>
            ))}
            <line x1="16" y1="156" x2="584" y2="156" stroke="var(--border)" strokeWidth="0.5" />
            <text x="20" y="174" fill="var(--muted-foreground)" fontSize="8" fontFamily="var(--font-mono)" letterSpacing="0.06em">START HERE</text>
            {processes.map((p, i) => {
                const y = 182 + i * 28;
                return (
                    <g key={p}>
                        <rect x="20" y={y} width="560" height="22" rx="1"
                            fill={i === 0 ? "color-mix(in oklab, var(--primary) 10%, var(--background))" : "var(--background)"}
                            stroke={i === 0 ? "var(--primary)" : "var(--border)"}
                            strokeWidth={i === 0 ? 1.5 : 1} />
                        <text x="32" y={y + 15} fill="var(--muted-foreground)" fontSize="8" fontFamily="var(--font-mono)">{String(i + 1)}</text>
                        <text x="48" y={y + 15} fill={i === 0 ? "var(--primary)" : "var(--foreground)"} fontSize="9" fontFamily="var(--font-mono)">{p}</text>
                    </g>
                );
            })}
            <text x="16" y="330" fill="var(--muted-foreground)" fontSize="8" fontFamily="var(--font-mono)" letterSpacing="0.08em">AUTOMATION — WHAT TO AUTOMATE FIRST</text>
        </svg>
    );
}
