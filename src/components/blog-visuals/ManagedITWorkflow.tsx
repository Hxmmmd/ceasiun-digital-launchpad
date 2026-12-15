export default function ManagedITWorkflow() {
    const services = [
        { label: "MONITORING", sub: "Infrastructure & uptime" },
        { label: "PATCH MGMT", sub: "OS, apps, firmware" },
        { label: "SECURITY", sub: "WAF, endpoint, SIEM" },
        { label: "BACKUP & DR", sub: "Daily, off-site, tested" },
        { label: "HELPDESK", sub: "User support & tickets" },
        { label: "CLOUD MGMT", sub: "AWS / GCP / Azure" },
        { label: "DEVOPS", sub: "CI/CD, deployments" },
    ];
    return (
        <svg role="img" aria-label="Managed IT services scope diagram" viewBox="0 0 500 280" width="100%" xmlns="http://www.w3.org/2000/svg">
            <title>Managed IT Services</title>
            <desc>Seven managed IT service disciplines delivered by an MSP under a fixed monthly engagement — from monitoring and patching to helpdesk and DevOps</desc>
            <rect width="500" height="280" fill="var(--card)" rx="4" />
            <text x="10" y="22" fill="var(--muted-foreground)" fontSize="7" fontFamily="var(--font-mono)" letterSpacing="0.08em">MANAGED IT SERVICES — WHAT AN MSP HANDLES</text>
            <line x1="10" y1="29" x2="490" y2="29" stroke="var(--border)" strokeWidth="0.5" />
            {/* Client box */}
            <rect x="10" y="40" width="100" height="180" rx="2" fill="var(--background)" stroke="var(--border)" strokeWidth="1" />
            <text x="60" y="88" textAnchor="middle" fill="var(--foreground)" fontSize="8" fontFamily="var(--font-mono)">YOUR</text>
            <text x="60" y="102" textAnchor="middle" fill="var(--foreground)" fontSize="8" fontFamily="var(--font-mono)">BUSINESS</text>
            <text x="60" y="122" textAnchor="middle" fill="var(--muted-foreground)" fontSize="6" fontFamily="var(--font-mono)">Focus on</text>
            <text x="60" y="134" textAnchor="middle" fill="var(--muted-foreground)" fontSize="6" fontFamily="var(--font-mono)">your customers</text>
            {/* MSP box */}
            <rect x="250" y="40" width="240" height="180" rx="2" fill="color-mix(in oklab, var(--primary) 8%, var(--background))" stroke="var(--primary)" strokeWidth="1.5" />
            <text x="370" y="58" textAnchor="middle" fill="var(--primary)" fontSize="8" fontFamily="var(--font-mono)" letterSpacing="0.06em">MANAGED SERVICE PROVIDER</text>
            <line x1="260" y1="64" x2="480" y2="64" stroke="var(--primary)" strokeWidth="0.5" opacity="0.4" />
            {services.map((s, i) => {
                const col = i % 2;
                const row = Math.floor(i / 2);
                const x = 262 + col * 118;
                const y = 72 + row * 38;
                if (i === 6) {
                    return (
                        <g key={s.label}>
                            <rect x="262" y={y} width="236" height="30" rx="1" fill="var(--background)" stroke="var(--border)" strokeWidth="0.75" />
                            <text x="380" y={y + 13} textAnchor="middle" fill="var(--foreground)" fontSize="7" fontFamily="var(--font-mono)">{s.label}</text>
                            <text x="380" y={y + 24} textAnchor="middle" fill="var(--muted-foreground)" fontSize="6" fontFamily="var(--font-mono)">{s.sub}</text>
                        </g>
                    );
                }
                return (
                    <g key={s.label}>
                        <rect x={x} y={y} width="110" height="30" rx="1" fill="var(--background)" stroke="var(--border)" strokeWidth="0.75" />
                        <text x={x + 55} y={y + 13} textAnchor="middle" fill="var(--foreground)" fontSize="7" fontFamily="var(--font-mono)">{s.label}</text>
                        <text x={x + 55} y={y + 24} textAnchor="middle" fill="var(--muted-foreground)" fontSize="6" fontFamily="var(--font-mono)">{s.sub}</text>
                    </g>
                );
            })}
            {/* Connection lines */}
            <line x1="110" y1="130" x2="248" y2="130" stroke="var(--primary)" strokeWidth="1" strokeDasharray="4 2" />
            <polygon points="244,126 252,130 244,134" fill="var(--primary)" />
            <text x="180" y="122" textAnchor="middle" fill="var(--muted-foreground)" fontSize="6" fontFamily="var(--font-mono)">service SLA</text>
            <line x1="248" y1="145" x2="110" y2="145" stroke="var(--border)" strokeWidth="1" strokeDasharray="4 2" />
            <polygon points="114,141 110,145 114,149" fill="var(--border)" />
            <text x="180" y="158" textAnchor="middle" fill="var(--muted-foreground)" fontSize="6" fontFamily="var(--font-mono)">reporting</text>
            {/* Benefit bar */}
            <rect x="10" y="234" width="480" height="18" rx="1" fill="var(--background)" stroke="var(--border)" strokeWidth="0.75" />
            <text x="250" y="246" textAnchor="middle" fill="var(--muted-foreground)" fontSize="6.5" fontFamily="var(--font-mono)">predictable monthly cost — no emergency break-fix invoices — proactive, not reactive</text>
            <text x="10" y="274" fill="var(--muted-foreground)" fontSize="7" fontFamily="var(--font-mono)" letterSpacing="0.08em">MANAGED IT SERVICES — MSP MODEL</text>
        </svg>
    );
}
