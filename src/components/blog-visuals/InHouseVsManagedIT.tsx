export default function InHouseVsManagedIT() {
    const rows = [
        { label: "Cost model", inhouse: "Salary + benefits + hardware", msp: "Fixed monthly fee" },
        { label: "Coverage", inhouse: "Business hours only", msp: "24 / 7 / 365" },
        { label: "Expertise breadth", inhouse: "One or two specialists", msp: "Full team across disciplines" },
        { label: "Scalability", inhouse: "Hire, train, wait months", msp: "Adjust scope in days" },
        { label: "Proactive vs reactive", inhouse: "Usually reactive", msp: "Proactive monitoring" },
        { label: "Staff turnover risk", inhouse: "High — single point of failure", msp: "Risk absorbed by provider" },
        { label: "Best fit", inhouse: "Large org, complex custom infra", msp: "SMB, growth-stage, lean teams" },
    ];
    return (
        <svg role="img" aria-label="In-house IT vs managed IT services comparison" viewBox="0 0 500 280" width="100%" xmlns="http://www.w3.org/2000/svg">
            <title>In-House IT vs Managed IT Services</title>
            <desc>Seven-row comparison of in-house IT teams versus managed service providers across cost, coverage, expertise, scalability, approach, and fit</desc>
            <rect width="500" height="280" fill="var(--card)" rx="4" />
            <text x="10" y="22" fill="var(--muted-foreground)" fontSize="7" fontFamily="var(--font-mono)" letterSpacing="0.08em">IN-HOUSE IT vs MANAGED SERVICE PROVIDER</text>
            <line x1="10" y1="29" x2="490" y2="29" stroke="var(--border)" strokeWidth="0.5" />
            <text x="150" y="44" fill="var(--muted-foreground)" fontSize="7.5" fontFamily="var(--font-mono)" letterSpacing="0.06em">IN-HOUSE</text>
            <text x="345" y="44" fill="var(--primary)" fontSize="7.5" fontFamily="var(--font-mono)" letterSpacing="0.06em">MANAGED IT (MSP)</text>
            <line x1="10" y1="48" x2="490" y2="48" stroke="var(--border)" strokeWidth="0.5" />
            {rows.map((row, i) => {
                const y = 56 + i * 29;
                return (
                    <g key={row.label}>
                        <rect x="10" y={y} width="490" height="23" rx="1"
                            fill={i % 2 === 0 ? "var(--background)" : "none"} stroke="none" />
                        <text x="12" y={y + 14} fill="var(--muted-foreground)" fontSize="6.5" fontFamily="var(--font-mono)">{row.label}</text>
                        <text x="150" y={y + 14} fill="var(--foreground)" fontSize="7" fontFamily="var(--font-mono)">{row.inhouse}</text>
                        <text x="345" y={y + 14} fill="var(--primary)" fontSize="7" fontFamily="var(--font-mono)">{row.msp}</text>
                    </g>
                );
            })}
            <line x1="10" y1="260" x2="490" y2="260" stroke="var(--border)" strokeWidth="0.5" />
            <text x="10" y="274" fill="var(--muted-foreground)" fontSize="7" fontFamily="var(--font-mono)" letterSpacing="0.08em">MANAGED IT SERVICES — IN-HOUSE vs MSP DECISION</text>
        </svg>
    );
}
