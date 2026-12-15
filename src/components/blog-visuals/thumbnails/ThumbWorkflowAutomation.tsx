export default function ThumbWorkflowAutomation() {
    const steps = ["Receive", "Log", "Assign", "Notify", "Follow up", "Close"];
    return (
        <svg role="img" aria-label="Before and after workflow automation" viewBox="0 0 600 338" width="100%" xmlns="http://www.w3.org/2000/svg">
            <title>Workflow Automation Before and After</title>
            <rect width="600" height="338" fill="var(--card)" rx="4" />
            <text x="16" y="26" fill="var(--muted-foreground)" fontSize="8" fontFamily="var(--font-mono)" letterSpacing="0.08em">AI / AUTOMATION</text>
            <line x1="16" y1="34" x2="584" y2="34" stroke="var(--border)" strokeWidth="0.5" />
            <text x="300" y="78" textAnchor="middle" fill="var(--foreground)" fontSize="22" fontFamily="var(--font-mono)" letterSpacing="0.04em">WORKFLOW AUTOMATION</text>
            <text x="300" y="98" textAnchor="middle" fill="var(--muted-foreground)" fontSize="10" fontFamily="var(--font-mono)">Turn repetitive manual work into a better system</text>
            {/* BEFORE label */}
            <text x="20" y="128" fill="var(--muted-foreground)" fontSize="8" fontFamily="var(--font-mono)" letterSpacing="0.06em">BEFORE — MANUAL</text>
            {steps.map((step, i) => (
                <g key={`b-${step}`}>
                    <rect x={20 + i * 93} y="136" width="82" height="38" rx="2"
                        fill="var(--background)" stroke="var(--border)" strokeWidth="1" strokeDasharray="4 2" />
                    <text x={61 + i * 93} y="159" textAnchor="middle" fill="var(--muted-foreground)" fontSize="8" fontFamily="var(--font-mono)">{step}</text>
                </g>
            ))}
            {/* AFTER label */}
            <text x="20" y="210" fill="var(--primary)" fontSize="8" fontFamily="var(--font-mono)" letterSpacing="0.06em">AFTER — AUTOMATED</text>
            {steps.map((step, i) => (
                <g key={`a-${step}`}>
                    <rect x={20 + i * 93} y="218" width="82" height="38" rx="2"
                        fill="color-mix(in oklab, var(--primary) 10%, var(--background))"
                        stroke="var(--primary)" strokeWidth="1" />
                    <text x={61 + i * 93} y="241" textAnchor="middle" fill="var(--primary)" fontSize="8" fontFamily="var(--font-mono)">{step}</text>
                    {i < steps.length - 1 && (
                        <>
                            <line x1={102 + i * 93} y1="237" x2={112 + i * 93} y2="237" stroke="var(--primary)" strokeWidth="1" />
                            <polygon points={`${108 + i * 93},233 ${114 + i * 93},237 ${108 + i * 93},241`} fill="var(--primary)" />
                        </>
                    )}
                </g>
            ))}
            {/* Result bar */}
            <rect x="20" y="274" width="560" height="22" rx="1" fill="color-mix(in oklab, var(--primary) 8%, var(--background))" stroke="var(--primary)" strokeWidth="0.75" />
            <text x="300" y="289" textAnchor="middle" fill="var(--primary)" fontSize="8.5" fontFamily="var(--font-mono)">Same result — zero manual effort</text>
            <text x="16" y="330" fill="var(--muted-foreground)" fontSize="8" fontFamily="var(--font-mono)" letterSpacing="0.08em">AUTOMATION — BEFORE vs AFTER</text>
        </svg>
    );
}
