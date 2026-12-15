export default function AccountingAutomationVisual() {
    return (
        <svg
            role="img"
            aria-label="Accounting workflow automation pipeline diagram"
            viewBox="0 0 500 280"
            width="100%"
            xmlns="http://www.w3.org/2000/svg"
        >
            <title>Accounting Workflow Automation</title>
            <desc>Document processing pipeline with AI review, human approval checkpoint, and audit trail</desc>

            <rect width="500" height="280" fill="var(--card)" rx="4" />

            {/* Pipeline steps — main row */}
            {[
                { x: 20, label: "DOCUMENT", sub: "intake" },
                { x: 100, label: "OCR", sub: "extract" },
                { x: 180, label: "AI REVIEW", sub: "classify" },
                { x: 300, label: "APPROVED", sub: "data entry" },
                { x: 380, label: "RECONCILE", sub: "verify" },
                { x: 440, label: "ARCHIVE", sub: "complete" },
            ].map((step, i) => (
                <g key={step.label}>
                    <rect
                        x={step.x}
                        y="100"
                        width="70"
                        height="50"
                        rx="2"
                        fill={i === 2 ? "color-mix(in oklab, var(--primary) 12%, var(--background))" : "var(--background)"}
                        stroke={i === 2 ? "var(--primary)" : "var(--border)"}
                        strokeWidth={i === 2 ? 1.5 : 1}
                    />
                    <text x={step.x + 35} y="121" textAnchor="middle" fill={i === 2 ? "var(--primary)" : "var(--foreground)"} fontSize="7" fontFamily="var(--font-mono)" letterSpacing="0.06em">{step.label}</text>
                    <text x={step.x + 35} y="137" textAnchor="middle" fill="var(--muted-foreground)" fontSize="6" fontFamily="var(--font-mono)">{step.sub}</text>
                    {/* Arrow between steps */}
                    {i < 5 && i !== 2 && (
                        <>
                            <line x1={step.x + 70} y1="125" x2={i === 1 ? 180 : (i < 4 ? step.x + 80 : step.x + 80)} y2="125" stroke="var(--border)" strokeWidth="1" />
                            <polygon points={`${i === 1 ? 178 : (i < 4 ? step.x + 78 : step.x + 78)},121 ${i === 1 ? 182 : (i < 4 ? step.x + 82 : step.x + 82)},125 ${i === 1 ? 178 : (i < 4 ? step.x + 78 : step.x + 78)},129`} fill="var(--border)" />
                        </>
                    )}
                </g>
            ))}

            {/* Arrow: OCR → AI REVIEW */}
            <line x1="170" y1="125" x2="178" y2="125" stroke="var(--border)" strokeWidth="1" />
            <polygon points="178,121 182,125 178,129" fill="var(--border)" />

            {/* AI REVIEW branch — flag for human */}
            <line x1="215" y1="100" x2="215" y2="60" stroke="var(--primary)" strokeWidth="1" strokeDasharray="4 2" />
            <rect x="175" y="30" width="90" height="30" rx="2" fill="var(--background)" stroke="var(--primary)" strokeWidth="1" />
            <text x="220" y="43" textAnchor="middle" fill="var(--primary)" fontSize="7" fontFamily="var(--font-mono)">HUMAN REVIEW</text>
            <text x="220" y="55" textAnchor="middle" fill="var(--muted-foreground)" fontSize="6" fontFamily="var(--font-mono)">flagged items</text>

            {/* Arrow from AI REVIEW to APPROVED */}
            <line x1="250" y1="125" x2="298" y2="125" stroke="var(--primary)" strokeWidth="1.5" />
            <polygon points="298,121 302,125 298,129" fill="var(--primary)" />

            {/* Arrow APPROVED → RECONCILE */}
            <line x1="370" y1="125" x2="378" y2="125" stroke="var(--border)" strokeWidth="1" />
            <polygon points="378,121 382,125 378,129" fill="var(--border)" />

            {/* Arrow RECONCILE → ARCHIVE */}
            <line x1="450" y1="125" x2="438" y2="125" stroke="var(--border)" strokeWidth="1" />

            {/* Audit trail note */}
            <rect x="10" y="185" width="480" height="30" rx="2" fill="var(--background)" stroke="var(--border)" strokeWidth="0.5" strokeDasharray="4 2" />
            <text x="20" y="203" fill="var(--muted-foreground)" fontSize="7" fontFamily="var(--font-mono)" letterSpacing="0.06em">AUDIT TRAIL — every action timestamped · attributed · logged</text>

            <text x="10" y="268" fill="var(--muted-foreground)" fontSize="7" fontFamily="var(--font-mono)" letterSpacing="0.08em">ACCOUNTING WORKFLOW AUTOMATION</text>
        </svg>
    );
}
