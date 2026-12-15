export default function ThumbManagedServices() {
    const services = ["Engineering", "QA & Testing", "DevOps", "Sys Admin", "Architecture", "Cloud Ops"];
    return (
        <svg role="img" aria-label="Managed services scope diagram" viewBox="0 0 600 338" width="100%" xmlns="http://www.w3.org/2000/svg">
            <title>Managed Services Scope</title>
            <rect width="600" height="338" fill="var(--card)" rx="4" />
            <text x="16" y="26" fill="var(--muted-foreground)" fontSize="8" fontFamily="var(--font-mono)" letterSpacing="0.08em">MANAGED SERVICES</text>
            <line x1="16" y1="34" x2="584" y2="34" stroke="var(--border)" strokeWidth="0.5" />
            <text x="300" y="78" textAnchor="middle" fill="var(--foreground)" fontSize="22" fontFamily="var(--font-mono)" letterSpacing="0.04em">MANAGED SERVICES</text>
            <text x="300" y="98" textAnchor="middle" fill="var(--muted-foreground)" fontSize="10" fontFamily="var(--font-mono)">Senior capability — without the overhead</text>
            {/* MSP outer box */}
            <rect x="30" y="114" width="540" height="176" rx="2"
                fill="color-mix(in oklab, var(--primary) 6%, var(--background))"
                stroke="var(--primary)" strokeWidth="1.5" />
            <text x="300" y="134" textAnchor="middle" fill="var(--primary)" fontSize="9" fontFamily="var(--font-mono)" letterSpacing="0.08em">MANAGED PARTNER — FLEXIBLE SCOPE</text>
            <line x1="46" y1="140" x2="554" y2="140" stroke="var(--primary)" strokeWidth="0.5" opacity="0.4" />
            {services.map((svc, i) => {
                const col = i % 3;
                const row = Math.floor(i / 3);
                const x = 46 + col * 176;
                const y = 150 + row * 68;
                return (
                    <g key={svc}>
                        <rect x={x} y={y} width="162" height="52" rx="2" fill="var(--background)" stroke="var(--border)" strokeWidth="1" />
                        <text x={x + 81} y={y + 30} textAnchor="middle" fill="var(--foreground)" fontSize="10" fontFamily="var(--font-mono)">{svc}</text>
                    </g>
                );
            })}
            <text x="16" y="330" fill="var(--muted-foreground)" fontSize="8" fontFamily="var(--font-mono)" letterSpacing="0.08em">MANAGED SERVICES — PARTNER CAPABILITY</text>
        </svg>
    );
}
