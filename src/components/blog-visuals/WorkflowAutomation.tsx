export default function WorkflowAutomation() {
    const manual = ["Enquiry\narrives", "Staff\nreads", "Logs CRM\nmanually", "Sends\nreply", "Sets\nreminder", "Chases\nup"];
    const auto = ["Enquiry\narrives", "CRM\nentry", "Instant\nacknowledge", "Reminder\nscheduled", "Auto\nfollow-up", "Record\nupdated"];
    return (
        <svg role="img" aria-label="Manual vs automated workflow comparison" viewBox="0 0 500 280" width="100%" xmlns="http://www.w3.org/2000/svg">
            <title>Manual vs Automated Workflow</title>
            <desc>Side-by-side comparison of a manual enquiry handling process versus the same process automated, showing time and error reduction</desc>
            <rect width="500" height="280" fill="var(--card)" rx="4" />
            <text x="10" y="22" fill="var(--muted-foreground)" fontSize="7" fontFamily="var(--font-mono)" letterSpacing="0.08em">MANUAL PROCESS vs AUTOMATED WORKFLOW</text>
            <line x1="10" y1="29" x2="490" y2="29" stroke="var(--border)" strokeWidth="0.5" />
            {/* Manual row */}
            <text x="10" y="52" fill="var(--muted-foreground)" fontSize="6.5" fontFamily="var(--font-mono)" letterSpacing="0.06em">MANUAL</text>
            <text x="440" y="52" fill="var(--muted-foreground)" fontSize="6.5" fontFamily="var(--font-mono)">15–25 min / enquiry</text>
            {manual.map((step, i) => {
                const x = 10 + i * 80;
                const lines = step.split("\n");
                return (
                    <g key={i}>
                        <rect x={x} y="56" width="68" height="44" rx="2" fill="var(--background)" stroke="var(--border)" strokeWidth="1" />
                        <text x={x + 34} y={lines.length === 2 ? "73" : "80"} textAnchor="middle" fill="var(--foreground)" fontSize="7" fontFamily="var(--font-mono)">{lines[0]}</text>
                        {lines[1] && <text x={x + 34} y="85" textAnchor="middle" fill="var(--foreground)" fontSize="7" fontFamily="var(--font-mono)">{lines[1]}</text>}
                        {i < manual.length - 1 && (
                            <>
                                <line x1={x + 68} y1="78" x2={x + 76} y2="78" stroke="var(--border)" strokeWidth="1" />
                                <polygon points={`${x + 76},74 ${x + 80},78 ${x + 76},82`} fill="var(--border)" />
                            </>
                        )}
                    </g>
                );
            })}
            {/* Cost annotation */}
            <rect x="10" y="108" width="480" height="16" rx="1" fill="var(--background)" stroke="var(--border)" strokeWidth="0.5" />
            <text x="250" y="119" textAnchor="middle" fill="var(--muted-foreground)" fontSize="6.5" fontFamily="var(--font-mono)">error-prone · inconsistent · slow · dependent on staff availability</text>
            {/* Automated row */}
            <text x="10" y="148" fill="var(--primary)" fontSize="6.5" fontFamily="var(--font-mono)" letterSpacing="0.06em">AUTOMATED</text>
            <text x="440" y="148" fill="var(--primary)" fontSize="6.5" fontFamily="var(--font-mono)">&lt; 30 seconds</text>
            {auto.map((step, i) => {
                const x = 10 + i * 80;
                const lines = step.split("\n");
                const isAuto = i > 0;
                return (
                    <g key={i}>
                        <rect x={x} y="152" width="68" height="44" rx="2"
                            fill={isAuto ? "color-mix(in oklab, var(--primary) 10%, var(--background))" : "var(--background)"}
                            stroke={isAuto ? "var(--primary)" : "var(--border)"}
                            strokeWidth={isAuto ? 1.5 : 1} />
                        <text x={x + 34} y={lines.length === 2 ? "169" : "176"} textAnchor="middle" fill={isAuto ? "var(--primary)" : "var(--foreground)"} fontSize="7" fontFamily="var(--font-mono)">{lines[0]}</text>
                        {lines[1] && <text x={x + 34} y="181" textAnchor="middle" fill={isAuto ? "var(--primary)" : "var(--foreground)"} fontSize="7" fontFamily="var(--font-mono)">{lines[1]}</text>}
                        {i < auto.length - 1 && (
                            <>
                                <line x1={x + 68} y1="174" x2={x + 76} y2="174" stroke={isAuto ? "var(--primary)" : "var(--border)"} strokeWidth="1" />
                                <polygon points={`${x + 76},170 ${x + 80},174 ${x + 76},178`} fill={isAuto ? "var(--primary)" : "var(--border)"} />
                            </>
                        )}
                    </g>
                );
            })}
            <rect x="10" y="204" width="480" height="16" rx="1" fill="color-mix(in oklab, var(--primary) 6%, var(--background))" stroke="var(--primary)" strokeWidth="0.75" />
            <text x="250" y="215" textAnchor="middle" fill="var(--primary)" fontSize="6.5" fontFamily="var(--font-mono)">consistent · instant · zero manual effort after setup · scales with volume</text>
            <text x="10" y="274" fill="var(--muted-foreground)" fontSize="7" fontFamily="var(--font-mono)" letterSpacing="0.08em">WORKFLOW AUTOMATION — BEFORE AND AFTER</text>
        </svg>
    );
}
