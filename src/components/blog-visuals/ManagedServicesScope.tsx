export default function ManagedServicesScope() {
    const services = [
        { label: "ENGINEERING", items: ["Feature development", "Code reviews", "Architecture decisions"] },
        { label: "QA", items: ["Manual & automated tests", "Regression suites", "Release validation"] },
        { label: "DEVOPS", items: ["CI/CD pipelines", "Infrastructure as code", "Cloud management"] },
        { label: "SECURITY", items: ["Vulnerability scanning", "Patch management", "Incident response"] },
        { label: "SUPPORT", items: ["Helpdesk coverage", "Monitoring & alerts", "On-call escalation"] },
        { label: "ADVISORY", items: ["Technical roadmap", "Vendor evaluation", "Risk assessment"] },
    ];
    return (
        <svg role="img" aria-label="Managed services scope diagram" viewBox="0 0 500 300" width="100%" xmlns="http://www.w3.org/2000/svg">
            <title>Managed Services Scope</title>
            <desc>Six managed services disciplines — engineering, QA, DevOps, security, support, and advisory — available through one engagement</desc>
            <rect width="500" height="300" fill="var(--card)" rx="4" />
            <text x="10" y="22" fill="var(--muted-foreground)" fontSize="7" fontFamily="var(--font-mono)" letterSpacing="0.08em">MANAGED SERVICES — CAPABILITY SCOPE</text>
            <line x1="10" y1="29" x2="490" y2="29" stroke="var(--border)" strokeWidth="0.5" />
            {services.map((s, i) => {
                const col = i % 3;
                const row = Math.floor(i / 3);
                const x = 10 + col * 162;
                const y = 38 + row * 108;
                const isAccent = i === 2;
                return (
                    <g key={s.label}>
                        <rect x={x} y={y} width="150" height="96" rx="2"
                            fill={isAccent ? "color-mix(in oklab, var(--primary) 12%, var(--background))" : "var(--background)"}
                            stroke={isAccent ? "var(--primary)" : "var(--border)"}
                            strokeWidth={isAccent ? 1.5 : 1} />
                        <text x={x + 12} y={y + 20} fill={isAccent ? "var(--primary)" : "var(--foreground)"} fontSize="8" fontFamily="var(--font-mono)" letterSpacing="0.06em">{s.label}</text>
                        <line x1={x + 10} y1={y + 28} x2={x + 140} y2={y + 28} stroke={isAccent ? "var(--primary)" : "var(--border)"} strokeWidth="0.5" />
                        {s.items.map((item, ii) => (
                            <g key={item}>
                                <circle cx={x + 18} cy={y + 44 + ii * 18} r="2" fill={isAccent ? "var(--primary)" : "var(--border)"} />
                                <text x={x + 26} y={y + 48 + ii * 18} fill="var(--foreground)" fontSize="6.5" fontFamily="var(--font-mono)">{item}</text>
                            </g>
                        ))}
                    </g>
                );
            })}
            <text x="10" y="291" fill="var(--muted-foreground)" fontSize="7" fontFamily="var(--font-mono)" letterSpacing="0.08em">MANAGED SERVICES — ONE ENGAGEMENT, MULTIPLE DISCIPLINES</text>
        </svg>
    );
}
