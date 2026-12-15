export default function ThumbSmallBusinessAI() {
    const items = [
        "WhatsApp AI Chatbot",
        "Lead Qualification Bot",
        "Invoice & Payment Reminders",
        "Social Content Scheduler",
        "CRM Auto-update",
    ];
    return (
        <svg role="img" aria-label="5 AI automations for small business" viewBox="0 0 600 338" width="100%" xmlns="http://www.w3.org/2000/svg">
            <title>AI Automation for Small Business</title>
            <rect width="600" height="338" fill="var(--card)" rx="4" />
            <text x="16" y="26" fill="var(--muted-foreground)" fontSize="8" fontFamily="var(--font-mono)" letterSpacing="0.08em">AI / AUTOMATION</text>
            <line x1="16" y1="34" x2="584" y2="34" stroke="var(--border)" strokeWidth="0.5" />
            <text x="300" y="78" textAnchor="middle" fill="var(--foreground)" fontSize="26" fontFamily="var(--font-mono)" letterSpacing="0.04em">AI AUTOMATION</text>
            <text x="300" y="98" textAnchor="middle" fill="var(--muted-foreground)" fontSize="10" fontFamily="var(--font-mono)">5 workflows every small business should use</text>
            {items.map((item, i) => {
                const y = 118 + i * 40;
                const isFirst = i === 0;
                return (
                    <g key={item}>
                        <rect x="80" y={y} width="440" height="30" rx="2"
                            fill={isFirst ? "color-mix(in oklab, var(--primary) 12%, var(--background))" : "var(--background)"}
                            stroke={isFirst ? "var(--primary)" : "var(--border)"}
                            strokeWidth={isFirst ? 1.5 : 1} />
                        <circle cx="98" cy={y + 15} r="6" fill={isFirst ? "var(--primary)" : "var(--border)"} />
                        <text x="109" y={y + 15} dominantBaseline="middle" fill="var(--muted-foreground)" fontSize="8" fontFamily="var(--font-mono)">{String(i + 1).padStart(2, "0")}</text>
                        <text x="128" y={y + 15} dominantBaseline="middle" fill={isFirst ? "var(--primary)" : "var(--foreground)"} fontSize="10" fontFamily="var(--font-mono)">{item}</text>
                    </g>
                );
            })}
            <text x="16" y="330" fill="var(--muted-foreground)" fontSize="8" fontFamily="var(--font-mono)" letterSpacing="0.08em">AI AUTOMATION — SMALL BUSINESS WORKFLOWS</text>
        </svg>
    );
}
