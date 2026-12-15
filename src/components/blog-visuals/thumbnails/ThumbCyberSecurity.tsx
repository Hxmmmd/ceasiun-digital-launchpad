export default function ThumbCyberSecurity() {
    const measures = ["Keep software updated", "HTTPS + valid SSL cert", "Web Application Firewall", "Strong passwords + 2FA", "Regular off-site backups", "Monitor for intrusions"];
    return (
        <svg role="img" aria-label="How to protect your website from cyber attacks" viewBox="0 0 600 338" width="100%" xmlns="http://www.w3.org/2000/svg">
            <title>Protect Website from Cyber Attacks</title>
            <rect width="600" height="338" fill="var(--card)" rx="4" />
            <text x="16" y="26" fill="var(--muted-foreground)" fontSize="8" fontFamily="var(--font-mono)" letterSpacing="0.08em">CYBER SECURITY — PROTECTION</text>
            <line x1="16" y1="34" x2="584" y2="34" stroke="var(--border)" strokeWidth="0.5" />
            <text x="300" y="72" textAnchor="middle" fill="var(--foreground)" fontSize="20" fontFamily="var(--font-mono)" letterSpacing="0.04em">WEBSITE PROTECTION</text>
            <text x="300" y="92" textAnchor="middle" fill="var(--muted-foreground)" fontSize="10" fontFamily="var(--font-mono)">Six practical measures every business must have</text>
            {measures.map((m, i) => {
                const col = i % 2;
                const row = Math.floor(i / 2);
                const x = 20 + col * 295;
                const y = 108 + row * 68;
                const isFirst = i === 0;
                return (
                    <g key={m}>
                        <rect x={x} y={y} width="276" height="52" rx="2"
                            fill={isFirst ? "color-mix(in oklab, var(--primary) 10%, var(--background))" : "var(--background)"}
                            stroke={isFirst ? "var(--primary)" : "var(--border)"}
                            strokeWidth={isFirst ? 1.5 : 1} />
                        <circle cx={x + 18} cy={y + 18} r="5" fill={isFirst ? "var(--primary)" : "var(--border)"} />
                        <text x={x + 14} y={y + 32} fill="var(--muted-foreground)" fontSize="8" fontFamily="var(--font-mono)">{String(i + 1).padStart(2, "0")}</text>
                        <text x={x + 32} y={y + 20} fill={isFirst ? "var(--primary)" : "var(--foreground)"} fontSize="9" fontFamily="var(--font-mono)">{m}</text>
                    </g>
                );
            })}
            <text x="16" y="330" fill="var(--muted-foreground)" fontSize="8" fontFamily="var(--font-mono)" letterSpacing="0.08em">CYBER SECURITY — WEBSITE ATTACK PREVENTION</text>
        </svg>
    );
}
