export default function ThumbManagedIT() {
    const services = ["Infrastructure Monitoring", "Patch Management", "Security Operations", "Backup & Recovery", "Helpdesk Support", "Cloud Management", "DevOps & CI/CD"];
    return (
        <svg role="img" aria-label="What is managed IT services" viewBox="0 0 600 338" width="100%" xmlns="http://www.w3.org/2000/svg">
            <title>Managed IT Services</title>
            <rect width="600" height="338" fill="var(--card)" rx="4" />
            <text x="16" y="26" fill="var(--muted-foreground)" fontSize="8" fontFamily="var(--font-mono)" letterSpacing="0.08em">MANAGED SERVICES — IT</text>
            <line x1="16" y1="34" x2="584" y2="34" stroke="var(--border)" strokeWidth="0.5" />
            <text x="300" y="72" textAnchor="middle" fill="var(--foreground)" fontSize="20" fontFamily="var(--font-mono)" letterSpacing="0.04em">MANAGED IT SERVICES</text>
            <text x="300" y="92" textAnchor="middle" fill="var(--muted-foreground)" fontSize="10" fontFamily="var(--font-mono)">What your MSP handles — so you don't have to</text>
            {/* MSP outer box */}
            <rect x="30" y="104" width="540" height="186" rx="2"
                fill="color-mix(in oklab, var(--primary) 6%, var(--background))"
                stroke="var(--primary)" strokeWidth="1.5" />
            <text x="300" y="122" textAnchor="middle" fill="var(--primary)" fontSize="9" fontFamily="var(--font-mono)" letterSpacing="0.08em">MANAGED SERVICE PROVIDER</text>
            <line x1="46" y1="128" x2="554" y2="128" stroke="var(--primary)" strokeWidth="0.5" opacity="0.4" />
            {services.map((svc, i) => {
                const col = i % 3;
                const row = Math.floor(i / 3);
                const x = 46 + col * 176;
                const y = 136 + row * 50;
                if (i === 6) {
                    return (
                        <g key={svc}>
                            <rect x="46" y={y} width="508" height="40" rx="1" fill="var(--background)" stroke="var(--border)" strokeWidth="1" />
                            <text x="300" y={y + 24} textAnchor="middle" fill="var(--foreground)" fontSize="9" fontFamily="var(--font-mono)">{svc}</text>
                        </g>
                    );
                }
                return (
                    <g key={svc}>
                        <rect x={x} y={y} width="162" height="38" rx="1" fill="var(--background)" stroke="var(--border)" strokeWidth="1" />
                        <text x={x + 81} y={y + 22} textAnchor="middle" fill="var(--foreground)" fontSize="8.5" fontFamily="var(--font-mono)">{svc}</text>
                    </g>
                );
            })}
            <text x="16" y="330" fill="var(--muted-foreground)" fontSize="8" fontFamily="var(--font-mono)" letterSpacing="0.08em">MANAGED IT — MSP SCOPE OF SERVICE</text>
        </svg>
    );
}
