export default function LogoVsBrand() {
    const logoItems = ["A visual mark or wordmark", "Identifies the business", "Appears on materials", "One file or asset set"];
    const brandItems = ["Typography system", "Colour palette (precise values)", "Visual language & imagery", "Voice and tone", "Layout & spacing rules", "Usage guidelines"];
    return (
        <svg role="img" aria-label="Logo versus brand identity comparison" viewBox="0 0 500 280" width="100%" xmlns="http://www.w3.org/2000/svg">
            <title>Logo versus Brand Identity</title>
            <desc>Comparison showing a logo as a single element versus a brand identity as a complete system including typography, colour, visual language, voice, and guidelines</desc>
            <rect width="500" height="280" fill="var(--card)" rx="4" />
            <text x="10" y="22" fill="var(--muted-foreground)" fontSize="7" fontFamily="var(--font-mono)" letterSpacing="0.08em">LOGO vs BRAND IDENTITY — WHAT IS THE DIFFERENCE?</text>
            <line x1="10" y1="29" x2="490" y2="29" stroke="var(--border)" strokeWidth="0.5" />
            {/* Logo column */}
            <rect x="10" y="38" width="225" height="224" rx="2" fill="var(--background)" stroke="var(--border)" strokeWidth="1" />
            <text x="122" y="58" textAnchor="middle" fill="var(--foreground)" fontSize="9" fontFamily="var(--font-mono)" letterSpacing="0.06em">LOGO</text>
            <text x="122" y="72" textAnchor="middle" fill="var(--muted-foreground)" fontSize="6.5" fontFamily="var(--font-mono)">one element of identity</text>
            <line x1="20" y1="80" x2="225" y2="80" stroke="var(--border)" strokeWidth="0.5" />
            {logoItems.map((item, i) => (
                <g key={item}>
                    <circle cx="28" cy={96 + i * 26} r="3" fill="var(--border)" />
                    <text x="38" y={100 + i * 26} fill="var(--foreground)" fontSize="7" fontFamily="var(--font-mono)">{item}</text>
                </g>
            ))}
            {/* Brand column */}
            <rect x="265" y="38" width="225" height="224" rx="2" fill="color-mix(in oklab, var(--primary) 8%, var(--background))" stroke="var(--primary)" strokeWidth="1.5" />
            <text x="377" y="58" textAnchor="middle" fill="var(--primary)" fontSize="9" fontFamily="var(--font-mono)" letterSpacing="0.06em">BRAND IDENTITY</text>
            <text x="377" y="72" textAnchor="middle" fill="var(--primary)" fontSize="6.5" fontFamily="var(--font-mono)">the complete system</text>
            <line x1="275" y1="80" x2="480" y2="80" stroke="var(--primary)" strokeWidth="0.5" opacity="0.4" />
            {brandItems.map((item, i) => (
                <g key={item}>
                    <circle cx="283" cy={96 + i * 26} r="3" fill="var(--primary)" opacity="0.8" />
                    <text x="293" y={100 + i * 26} fill="var(--foreground)" fontSize="7" fontFamily="var(--font-mono)">{item}</text>
                </g>
            ))}
            {/* Divider label */}
            <text x="247" y="152" textAnchor="middle" fill="var(--border)" fontSize="12" fontFamily="var(--font-mono)">+</text>
            <text x="247" y="168" textAnchor="middle" fill="var(--muted-foreground)" fontSize="6" fontFamily="var(--font-mono)">plus</text>
            <text x="10" y="274" fill="var(--muted-foreground)" fontSize="7" fontFamily="var(--font-mono)" letterSpacing="0.08em">LOGO vs BRAND IDENTITY — SCOPE COMPARISON</text>
        </svg>
    );
}
