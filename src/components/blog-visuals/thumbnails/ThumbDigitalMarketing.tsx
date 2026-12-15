export default function ThumbDigitalMarketing() {
    return (
        <svg role="img" aria-label="Digital marketing as a system" viewBox="0 0 600 338" width="100%" xmlns="http://www.w3.org/2000/svg">
            <title>Digital Marketing System</title>
            <rect width="600" height="338" fill="var(--card)" rx="4" />
            <text x="16" y="26" fill="var(--muted-foreground)" fontSize="8" fontFamily="var(--font-mono)" letterSpacing="0.08em">DIGITAL MARKETING</text>
            <line x1="16" y1="34" x2="584" y2="34" stroke="var(--border)" strokeWidth="0.5" />
            <text x="300" y="78" textAnchor="middle" fill="var(--foreground)" fontSize="22" fontFamily="var(--font-mono)" letterSpacing="0.04em">DIGITAL MARKETING SYSTEM</text>
            <text x="300" y="98" textAnchor="middle" fill="var(--muted-foreground)" fontSize="10" fontFamily="var(--font-mono)">Not a tactic — a connected, measurable system</text>
            {/* Channel boxes */}
            {["SEO", "PAID ADS", "SOCIAL"].map((ch, i) => (
                <g key={ch}>
                    <rect x="40" y={130 + i * 54} width="110" height="40" rx="2" fill="var(--background)" stroke="var(--border)" strokeWidth="1" />
                    <text x="95" y={130 + i * 54 + 24} textAnchor="middle" fill="var(--foreground)" fontSize="10" fontFamily="var(--font-mono)" letterSpacing="0.06em">{ch}</text>
                </g>
            ))}
            {/* Converging arrows to SYSTEM */}
            {[150, 204, 258].map((y) => (
                <g key={y}>
                    <line x1="150" y1={y} x2="225" y2="204" stroke="var(--border)" strokeWidth="1" />
                    <polygon points={`221,200 227,204 221,208`} fill="var(--border)" />
                </g>
            ))}
            {/* System box */}
            <rect x="230" y="174" width="140" height="60" rx="2"
                fill="color-mix(in oklab, var(--primary) 12%, var(--background))"
                stroke="var(--primary)" strokeWidth="1.5" />
            <text x="300" y="202" textAnchor="middle" fill="var(--primary)" fontSize="13" fontFamily="var(--font-mono)" letterSpacing="0.06em">SYSTEM</text>
            <text x="300" y="220" textAnchor="middle" fill="var(--muted-foreground)" fontSize="8" fontFamily="var(--font-mono)">track · measure · iterate</text>
            {/* Arrow to GROWTH */}
            <line x1="370" y1="204" x2="415" y2="204" stroke="var(--primary)" strokeWidth="1.5" />
            <polygon points="411,200 417,204 411,208" fill="var(--primary)" />
            {/* Growth box */}
            <rect x="420" y="174" width="140" height="60" rx="2" fill="var(--background)" stroke="var(--border)" strokeWidth="1" />
            <text x="490" y="202" textAnchor="middle" fill="var(--foreground)" fontSize="13" fontFamily="var(--font-mono)" letterSpacing="0.06em">GROWTH</text>
            <text x="490" y="220" textAnchor="middle" fill="var(--muted-foreground)" fontSize="8" fontFamily="var(--font-mono)">qualified leads</text>
            <text x="16" y="330" fill="var(--muted-foreground)" fontSize="8" fontFamily="var(--font-mono)" letterSpacing="0.08em">DIGITAL MARKETING — SYSTEM NOT A TACTIC</text>
        </svg>
    );
}
