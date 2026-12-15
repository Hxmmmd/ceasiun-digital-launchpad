export default function DigitalSecurityFoundation() {
    const pillars = [
        { label: "UPDATES", sub: "CMS, plugins, server", detail: "Most breaches start with outdated software" },
        { label: "HTTPS", sub: "SSL certificate + redirect", detail: "Encrypts data, required for trust" },
        { label: "WAF", sub: "Web application firewall", detail: "Blocks SQLi, XSS, brute-force" },
        { label: "ACCESS", sub: "Strong passwords + 2FA", detail: "Credential exposure is the second biggest vector" },
        { label: "BACKUPS", sub: "Off-site, daily, tested", detail: "Recovery capability when defences fail" },
    ];
    return (
        <svg role="img" aria-label="Website security foundation pillars" viewBox="0 0 500 280" width="100%" xmlns="http://www.w3.org/2000/svg">
            <title>Digital Security Foundation</title>
            <desc>Five pillars of website security: updates, HTTPS, WAF, access controls, and backups — the defence-in-depth approach</desc>
            <rect width="500" height="280" fill="var(--card)" rx="4" />
            <text x="10" y="22" fill="var(--muted-foreground)" fontSize="7" fontFamily="var(--font-mono)" letterSpacing="0.08em">WEBSITE SECURITY — FIVE FOUNDATION CONTROLS</text>
            <line x1="10" y1="29" x2="490" y2="29" stroke="var(--border)" strokeWidth="0.5" />
            {pillars.map((p, i) => {
                const x = 10 + i * 96;
                return (
                    <g key={p.label}>
                        <rect x={x} y="38" width="84" height="180" rx="2" fill={i === 0 ? "color-mix(in oklab, var(--primary) 12%, var(--background))" : "var(--background)"} stroke={i === 0 ? "var(--primary)" : "var(--border)"} strokeWidth={i === 0 ? 1.5 : 1} />
                        <text x={x + 42} y="62" textAnchor="middle" fill={i === 0 ? "var(--primary)" : "var(--foreground)"} fontSize="7.5" fontFamily="var(--font-mono)" letterSpacing="0.06em">{p.label}</text>
                        <line x1={x + 10} y1="70" x2={x + 74} y2="70" stroke={i === 0 ? "var(--primary)" : "var(--border)"} strokeWidth="0.5" />
                        <text x={x + 42} y="86" textAnchor="middle" fill="var(--muted-foreground)" fontSize="6" fontFamily="var(--font-mono)">{p.sub.split(" ")[0]}</text>
                        <text x={x + 42} y="98" textAnchor="middle" fill="var(--muted-foreground)" fontSize="6" fontFamily="var(--font-mono)">{p.sub.split(" ").slice(1).join(" ")}</text>
                        <line x1={x + 10} y1="108" x2={x + 74} y2="108" stroke="var(--border)" strokeWidth="0.5" />
                        {p.detail.split(" ").reduce((acc: string[][], word, wi) => {
                            const last = acc[acc.length - 1];
                            if (last && (last.join(" ") + " " + word).length <= 14) { last.push(word); }
                            else { acc.push([word]); }
                            return acc;
                        }, []).map((line, li) => (
                            <text key={li} x={x + 42} y={124 + li * 13} textAnchor="middle" fill="var(--muted-foreground)" fontSize="5.5" fontFamily="var(--font-mono)">{line.join(" ")}</text>
                        ))}
                    </g>
                );
            })}
            {/* Base */}
            <rect x="10" y="226" width="480" height="20" rx="2" fill="color-mix(in oklab, var(--primary) 8%, var(--background))" stroke="var(--primary)" strokeWidth="1" />
            <text x="250" y="239" textAnchor="middle" fill="var(--primary)" fontSize="7" fontFamily="var(--font-mono)" letterSpacing="0.06em">DEFENCE IN DEPTH — STACK ALL FIVE, TEST ALL FIVE</text>
            <text x="10" y="274" fill="var(--muted-foreground)" fontSize="7" fontFamily="var(--font-mono)" letterSpacing="0.08em">WEBSITE SECURITY FOUNDATION</text>
        </svg>
    );
}
