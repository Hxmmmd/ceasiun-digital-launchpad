export default function ThumbLogoVsBrand() {
    const logoItems = ["Visual mark", "Recognition shorthand", "One file"];
    const brandItems = ["Typography system", "Colour palette", "Visual language", "Voice and tone", "Usage guidelines", "Every touchpoint"];
    return (
        <svg role="img" aria-label="Logo vs brand identity comparison" viewBox="0 0 600 338" width="100%" xmlns="http://www.w3.org/2000/svg">
            <title>Logo vs Brand Identity</title>
            <rect width="600" height="338" fill="var(--card)" rx="4" />
            <text x="16" y="26" fill="var(--muted-foreground)" fontSize="8" fontFamily="var(--font-mono)" letterSpacing="0.08em">BRANDING</text>
            <line x1="16" y1="34" x2="584" y2="34" stroke="var(--border)" strokeWidth="0.5" />
            <text x="300" y="78" textAnchor="middle" fill="var(--foreground)" fontSize="22" fontFamily="var(--font-mono)" letterSpacing="0.04em">LOGO vs BRAND IDENTITY</text>
            <text x="300" y="98" textAnchor="middle" fill="var(--muted-foreground)" fontSize="10" fontFamily="var(--font-mono)">A logo is one element — a brand is the whole system</text>
            {/* Logo column */}
            <rect x="40" y="114" width="230" height="180" rx="2" fill="var(--background)" stroke="var(--border)" strokeWidth="1" />
            <text x="155" y="136" textAnchor="middle" fill="var(--foreground)" fontSize="13" fontFamily="var(--font-mono)" letterSpacing="0.06em">LOGO</text>
            <line x1="55" y1="144" x2="255" y2="144" stroke="var(--border)" strokeWidth="0.5" />
            {logoItems.map((item, i) => (
                <text key={item} x="65" y={160 + i * 20} fill="var(--muted-foreground)" fontSize="8.5" fontFamily="var(--font-mono)">{item}</text>
            ))}
            {/* Brand column */}
            <rect x="330" y="114" width="230" height="180" rx="2"
                fill="color-mix(in oklab, var(--primary) 12%, var(--background))"
                stroke="var(--primary)" strokeWidth="1.5" />
            <text x="445" y="136" textAnchor="middle" fill="var(--primary)" fontSize="13" fontFamily="var(--font-mono)" letterSpacing="0.06em">BRAND IDENTITY</text>
            <line x1="345" y1="144" x2="545" y2="144" stroke="var(--primary)" strokeWidth="0.5" opacity="0.4" />
            {brandItems.map((item, i) => (
                <text key={item} x="350" y={160 + i * 20} fill="var(--primary)" fontSize="8.5" fontFamily="var(--font-mono)">{item}</text>
            ))}
            {/* Divider */}
            <text x="300" y="210" textAnchor="middle" fill="var(--border)" fontSize="22" fontFamily="var(--font-mono)">+</text>
            <text x="16" y="330" fill="var(--muted-foreground)" fontSize="8" fontFamily="var(--font-mono)" letterSpacing="0.08em">BRANDING — LOGO vs FULL BRAND IDENTITY</text>
        </svg>
    );
}
