export default function ThumbReactNativeArch() {
    return (
        <svg role="img" aria-label="React Native cross-platform architecture" viewBox="0 0 600 338" width="100%" xmlns="http://www.w3.org/2000/svg">
            <title>React Native Architecture</title>
            <rect width="600" height="338" fill="var(--card)" rx="4" />
            <text x="16" y="26" fill="var(--muted-foreground)" fontSize="8" fontFamily="var(--font-mono)" letterSpacing="0.08em">APP DEVELOPMENT — REACT NATIVE</text>
            <line x1="16" y1="34" x2="584" y2="34" stroke="var(--border)" strokeWidth="0.5" />
            <text x="300" y="78" textAnchor="middle" fill="var(--foreground)" fontSize="22" fontFamily="var(--font-mono)" letterSpacing="0.04em">REACT NATIVE</text>
            <text x="300" y="98" textAnchor="middle" fill="var(--muted-foreground)" fontSize="10" fontFamily="var(--font-mono)">One codebase — iOS and Android</text>
            {/* Shared JS layer */}
            <rect x="120" y="118" width="360" height="50" rx="2"
                fill="color-mix(in oklab, var(--primary) 12%, var(--background))"
                stroke="var(--primary)" strokeWidth="1.5" />
            <text x="300" y="140" textAnchor="middle" fill="var(--primary)" fontSize="12" fontFamily="var(--font-mono)" letterSpacing="0.06em">SHARED JS / TS CODEBASE</text>
            <text x="300" y="158" textAnchor="middle" fill="var(--muted-foreground)" fontSize="8" fontFamily="var(--font-mono)">React components · business logic · navigation</text>
            {/* Arrows down */}
            <line x1="200" y1="168" x2="160" y2="192" stroke="var(--primary)" strokeWidth="1.2" />
            <polygon points="156,188 158,196 164,190" fill="var(--primary)" />
            <line x1="400" y1="168" x2="440" y2="192" stroke="var(--primary)" strokeWidth="1.2" />
            <polygon points="436,188 442,190 440,196" fill="var(--primary)" />
            {/* Platform boxes */}
            <rect x="60" y="196" width="200" height="60" rx="2" fill="var(--background)" stroke="var(--border)" strokeWidth="1" />
            <text x="160" y="224" textAnchor="middle" fill="var(--foreground)" fontSize="12" fontFamily="var(--font-mono)">iOS</text>
            <text x="160" y="242" textAnchor="middle" fill="var(--muted-foreground)" fontSize="8" fontFamily="var(--font-mono)">Native UIKit components</text>
            <rect x="340" y="196" width="200" height="60" rx="2" fill="var(--background)" stroke="var(--border)" strokeWidth="1" />
            <text x="440" y="224" textAnchor="middle" fill="var(--foreground)" fontSize="12" fontFamily="var(--font-mono)">Android</text>
            <text x="440" y="242" textAnchor="middle" fill="var(--muted-foreground)" fontSize="8" fontFamily="var(--font-mono)">Native Jetpack components</text>
            {/* result */}
            <line x1="16" y1="274" x2="584" y2="274" stroke="var(--border)" strokeWidth="0.5" />
            <text x="300" y="292" textAnchor="middle" fill="var(--muted-foreground)" fontSize="8.5" fontFamily="var(--font-mono)">Build once · deploy to both app stores · maintain one codebase</text>
            <text x="16" y="330" fill="var(--muted-foreground)" fontSize="8" fontFamily="var(--font-mono)" letterSpacing="0.08em">REACT NATIVE — CROSS-PLATFORM ARCHITECTURE</text>
        </svg>
    );
}
