export default function ThumbMobileAppDecision() {
    return (
        <svg role="img" aria-label="When does your business need a mobile app" viewBox="0 0 600 338" width="100%" xmlns="http://www.w3.org/2000/svg">
            <title>Mobile App Decision</title>
            <rect width="600" height="338" fill="var(--card)" rx="4" />
            <text x="16" y="26" fill="var(--muted-foreground)" fontSize="8" fontFamily="var(--font-mono)" letterSpacing="0.08em">APP DEVELOPMENT</text>
            <line x1="16" y1="34" x2="584" y2="34" stroke="var(--border)" strokeWidth="0.5" />
            <text x="300" y="78" textAnchor="middle" fill="var(--foreground)" fontSize="26" fontFamily="var(--font-mono)" letterSpacing="0.04em">MOBILE APP</text>
            <text x="300" y="98" textAnchor="middle" fill="var(--muted-foreground)" fontSize="10" fontFamily="var(--font-mono)">When does your business need one?</text>
            {/* iOS pillar */}
            <rect x="90" y="118" width="180" height="160" rx="2"
                fill="color-mix(in oklab, var(--primary) 12%, var(--background))"
                stroke="var(--primary)" strokeWidth="1.5" />
            <text x="180" y="162" textAnchor="middle" fill="var(--primary)" fontSize="22" fontFamily="var(--font-mono)" letterSpacing="0.04em">iOS</text>
            <line x1="110" y1="174" x2="250" y2="174" stroke="var(--primary)" strokeWidth="0.5" opacity="0.4" />
            {["Booking & ordering", "Loyalty programmes", "Account management"].map((t, i) => (
                <text key={t} x="180" y={188 + i * 18} textAnchor="middle" fill="var(--muted-foreground)" fontSize="8" fontFamily="var(--font-mono)">{t}</text>
            ))}
            {/* Android pillar */}
            <rect x="330" y="118" width="180" height="160" rx="2"
                fill="var(--background)"
                stroke="var(--border)" strokeWidth="1" />
            <text x="420" y="162" textAnchor="middle" fill="var(--foreground)" fontSize="22" fontFamily="var(--font-mono)" letterSpacing="0.04em">Android</text>
            <line x1="350" y1="174" x2="490" y2="174" stroke="var(--border)" strokeWidth="0.5" />
            {["Field operations", "Delivery tracking", "Offline data capture"].map((t, i) => (
                <text key={t} x="420" y={188 + i * 18} textAnchor="middle" fill="var(--muted-foreground)" fontSize="8" fontFamily="var(--font-mono)">{t}</text>
            ))}
            {/* base connector */}
            <rect x="90" y="278" width="420" height="10" rx="1" fill="var(--border)" />
            <text x="300" y="302" textAnchor="middle" fill="var(--muted-foreground)" fontSize="8" fontFamily="var(--font-mono)">React Native — one codebase, both platforms</text>
            <text x="16" y="330" fill="var(--muted-foreground)" fontSize="8" fontFamily="var(--font-mono)" letterSpacing="0.08em">MOBILE APP DEVELOPMENT — PLATFORM DECISION</text>
        </svg>
    );
}
