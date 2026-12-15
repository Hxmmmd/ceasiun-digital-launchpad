export default function SmallBusinessAutomations() {
    const automations = [
        { n: "01", label: "WhatsApp AI Chatbot", benefit: "24/7 customer query handling — zero staff cost overnight", trigger: "Message received" },
        { n: "02", label: "Lead Qualification Bot", benefit: "Score and route inbound leads without manual review", trigger: "Form submitted" },
        { n: "03", label: "Invoice Reminders", benefit: "Automated payment chasing on schedule", trigger: "Due date approaching" },
        { n: "04", label: "Social Content Scheduler", benefit: "AI-drafted captions published across platforms", trigger: "Calendar trigger" },
        { n: "05", label: "CRM Auto-Update", benefit: "Records updated when clients reply to email", trigger: "Email reply detected" },
    ];
    return (
        <svg role="img" aria-label="5 AI automations for small business" viewBox="0 0 500 300" width="100%" xmlns="http://www.w3.org/2000/svg">
            <title>AI Automations for Small Business</title>
            <desc>Five practical AI automation workflows with triggers and benefits for small businesses</desc>
            <rect width="500" height="300" fill="var(--card)" rx="4" />
            <text x="10" y="22" fill="var(--muted-foreground)" fontSize="7" fontFamily="var(--font-mono)" letterSpacing="0.08em">PRACTICAL AI AUTOMATION WORKFLOWS</text>
            <line x1="10" y1="29" x2="490" y2="29" stroke="var(--border)" strokeWidth="0.5" />
            {automations.map((a, i) => {
                const y = 38 + i * 48;
                const isAccent = i === 0;
                return (
                    <g key={a.n}>
                        <rect x="10" y={y} width="38" height="38" rx="2"
                            fill={isAccent ? "color-mix(in oklab, var(--primary) 12%, var(--background))" : "var(--background)"}
                            stroke={isAccent ? "var(--primary)" : "var(--border)"}
                            strokeWidth={isAccent ? 1.5 : 1} />
                        <text x="29" y={y + 24} textAnchor="middle" fill={isAccent ? "var(--primary)" : "var(--muted-foreground)"} fontSize="11" fontFamily="var(--font-mono)">{a.n}</text>
                        <rect x="56" y={y} width="434" height="38" rx="2" fill="var(--background)" stroke="var(--border)" strokeWidth="1" />
                        <text x="66" y={y + 15} fill="var(--foreground)" fontSize="8" fontFamily="var(--font-mono)">{a.label}</text>
                        <text x="66" y={y + 29} fill="var(--muted-foreground)" fontSize="6.5" fontFamily="var(--font-mono)">{a.benefit}</text>
                        <rect x="350" y={y + 6} width="130" height="16" rx="1" fill="var(--background)" stroke="var(--border)" strokeWidth="0.5" />
                        <text x="415" y={y + 18} textAnchor="middle" fill="var(--muted-foreground)" fontSize="6" fontFamily="var(--font-mono)" letterSpacing="0.04em">TRIGGER: {a.trigger}</text>
                    </g>
                );
            })}
            <text x="10" y="291" fill="var(--muted-foreground)" fontSize="7" fontFamily="var(--font-mono)" letterSpacing="0.08em">AI AUTOMATION — SMALL BUSINESS WORKFLOWS</text>
        </svg>
    );
}
