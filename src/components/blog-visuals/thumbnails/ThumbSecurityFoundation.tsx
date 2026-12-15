export default function ThumbSecurityFoundation() {
    const layers = ["WAF — PERIMETER", "AUTHENTICATION", "PATCHING", "MONITORING", "BACKUP & RECOVERY"];
    return (
        <svg role="img" aria-label="Digital security defence layers" viewBox="0 0 600 338" width="100%" xmlns="http://www.w3.org/2000/svg">
            <title>Digital Security Foundation</title>
            <rect width="600" height="338" fill="var(--card)" rx="4" />
            <text x="16" y="26" fill="var(--muted-foreground)" fontSize="8" fontFamily="var(--font-mono)" letterSpacing="0.08em">CYBER SECURITY</text>
            <line x1="16" y1="34" x2="584" y2="34" stroke="var(--border)" strokeWidth="0.5" />
            <text x="300" y="78" textAnchor="middle" fill="var(--foreground)" fontSize="22" fontFamily="var(--font-mono)" letterSpacing="0.04em">SECURITY FOUNDATION</text>
            <text x="300" y="98" textAnchor="middle" fill="var(--muted-foreground)" fontSize="10" fontFamily="var(--font-mono)">Defence in depth — five layers of protection</text>
            {layers.map((layer, i) => {
                const y = 116 + i * 38;
                const isFirst = i === 0;
                const w = 480 - i * 36;
                const x = (600 - w) / 2;
                return (
                    <g key={layer}>
                        <rect x={x} y={y} width={w} height="28" rx="2"
                            fill={isFirst ? "color-mix(in oklab, var(--primary) 14%, var(--background))" : "var(--background)"}
                            stroke={isFirst ? "var(--primary)" : "var(--border)"}
                            strokeWidth={isFirst ? 1.5 : 1} />
                        <text x="300" y={y + 18} textAnchor="middle" fill={isFirst ? "var(--primary)" : "var(--foreground)"} fontSize="9" fontFamily="var(--font-mono)" letterSpacing="0.06em">{layer}</text>
                    </g>
                );
            })}
            <text x="16" y="330" fill="var(--muted-foreground)" fontSize="8" fontFamily="var(--font-mono)" letterSpacing="0.08em">CYBER SECURITY — DEFENCE IN DEPTH</text>
        </svg>
    );
}
