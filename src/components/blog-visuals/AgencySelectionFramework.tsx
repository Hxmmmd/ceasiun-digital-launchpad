export default function AgencySelectionFramework() {
    const criteria = [
        { label: "Portfolio", question: "Does their work include your type of project?", weight: "Critical" },
        { label: "Scope Clarity", question: "Is every deliverable, page, and feature written down?", weight: "Critical" },
        { label: "Communication", question: "Do they respond promptly and answer the actual question?", weight: "Critical" },
        { label: "Technology", question: "Can they explain the platform choice in plain language?", weight: "Important" },
        { label: "Team", question: "Who actually builds it — seniors or juniors?", weight: "Important" },
        { label: "Timeline", question: "Is the schedule realistic given the stated scope?", weight: "Important" },
        { label: "Price vs Value", question: "Does the quote reflect team quality and scope?", weight: "Consider" },
    ];
    return (
        <svg role="img" aria-label="Agency selection evaluation framework" viewBox="0 0 500 300" width="100%" xmlns="http://www.w3.org/2000/svg">
            <title>Agency Selection Framework</title>
            <desc>Seven evaluation criteria for choosing a web development company, weighted by importance from Critical to Consider</desc>
            <rect width="500" height="300" fill="var(--card)" rx="4" />
            <text x="10" y="22" fill="var(--muted-foreground)" fontSize="7" fontFamily="var(--font-mono)" letterSpacing="0.08em">WEB DEVELOPMENT AGENCY — EVALUATION CRITERIA</text>
            <line x1="10" y1="29" x2="490" y2="29" stroke="var(--border)" strokeWidth="0.5" />
            <text x="20" y="44" fill="var(--muted-foreground)" fontSize="6" fontFamily="var(--font-mono)" letterSpacing="0.06em">CRITERION</text>
            <text x="130" y="44" fill="var(--muted-foreground)" fontSize="6" fontFamily="var(--font-mono)" letterSpacing="0.06em">QUESTION TO ASK</text>
            <text x="440" y="44" fill="var(--muted-foreground)" fontSize="6" fontFamily="var(--font-mono)" letterSpacing="0.06em">WEIGHT</text>
            <line x1="10" y1="48" x2="490" y2="48" stroke="var(--border)" strokeWidth="0.5" />
            {criteria.map((c, i) => {
                const y = 56 + i * 30;
                const isCrit = c.weight === "Critical";
                const isImp = c.weight === "Important";
                return (
                    <g key={c.label}>
                        <rect x="10" y={y} width="480" height="24" rx="1"
                            fill={i % 2 === 0 ? "var(--background)" : "none"}
                            stroke="none" />
                        <text x="20" y={y + 15} fill="var(--foreground)" fontSize="7.5" fontFamily="var(--font-mono)">{c.label}</text>
                        <text x="130" y={y + 15} fill="var(--muted-foreground)" fontSize="6.5" fontFamily="var(--font-mono)">{c.question}</text>
                        <rect x="435" y={y + 4} width="52" height="16" rx="1"
                            fill={isCrit ? "color-mix(in oklab, var(--primary) 15%, var(--background))" : "var(--background)"}
                            stroke={isCrit ? "var(--primary)" : "var(--border)"}
                            strokeWidth={isCrit ? 1.5 : 1} />
                        <text x="461" y={y + 15} textAnchor="middle" fill={isCrit ? "var(--primary)" : isImp ? "var(--foreground)" : "var(--muted-foreground)"} fontSize="6" fontFamily="var(--font-mono)">{c.weight}</text>
                    </g>
                );
            })}
            <text x="10" y="291" fill="var(--muted-foreground)" fontSize="7" fontFamily="var(--font-mono)" letterSpacing="0.08em">AGENCY SELECTION — EVALUATION FRAMEWORK</text>
        </svg>
    );
}
