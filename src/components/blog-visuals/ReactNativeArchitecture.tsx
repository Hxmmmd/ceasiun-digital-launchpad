export default function ReactNativeArchitecture() {
    return (
        <svg role="img" aria-label="React Native architecture diagram" viewBox="0 0 500 280" width="100%" xmlns="http://www.w3.org/2000/svg">
            <title>React Native Architecture</title>
            <desc>React Native architecture showing JavaScript business logic layer bridging to native iOS and Android UI components</desc>
            <rect width="500" height="280" fill="var(--card)" rx="4" />
            <text x="10" y="22" fill="var(--muted-foreground)" fontSize="7" fontFamily="var(--font-mono)" letterSpacing="0.08em">REACT NATIVE — CROSS-PLATFORM ARCHITECTURE</text>
            <line x1="10" y1="29" x2="490" y2="29" stroke="var(--border)" strokeWidth="0.5" />
            {/* Shared JS layer */}
            <rect x="100" y="38" width="300" height="54" rx="2" fill="color-mix(in oklab, var(--primary) 12%, var(--background))" stroke="var(--primary)" strokeWidth="1.5" />
            <text x="250" y="58" textAnchor="middle" fill="var(--primary)" fontSize="8" fontFamily="var(--font-mono)" letterSpacing="0.06em">SHARED JAVASCRIPT / TYPESCRIPT</text>
            <text x="250" y="72" textAnchor="middle" fill="var(--muted-foreground)" fontSize="6.5" fontFamily="var(--font-mono)">Business logic, state, navigation, API calls — written once</text>
            {/* Bridge / JSI */}
            <line x1="250" y1="92" x2="250" y2="108" stroke="var(--primary)" strokeWidth="1" strokeDasharray="4 2" />
            <rect x="175" y="108" width="150" height="28" rx="2" fill="var(--background)" stroke="var(--border)" strokeWidth="1" />
            <text x="250" y="122" textAnchor="middle" fill="var(--muted-foreground)" fontSize="7" fontFamily="var(--font-mono)" letterSpacing="0.04em">BRIDGE / JSI LAYER</text>
            <text x="250" y="132" textAnchor="middle" fill="var(--muted-foreground)" fontSize="6" fontFamily="var(--font-mono)">translates JS calls to native</text>
            {/* Split to platforms */}
            <line x1="200" y1="136" x2="140" y2="160" stroke="var(--border)" strokeWidth="1" />
            <polygon points="136,158 140,166 144,158" fill="var(--border)" />
            <line x1="300" y1="136" x2="360" y2="160" stroke="var(--border)" strokeWidth="1" />
            <polygon points="356,158 360,166 364,158" fill="var(--border)" />
            {/* iOS */}
            <rect x="60" y="166" width="160" height="68" rx="2" fill="var(--background)" stroke="var(--border)" strokeWidth="1" />
            <text x="140" y="184" textAnchor="middle" fill="var(--foreground)" fontSize="8" fontFamily="var(--font-mono)">iOS</text>
            <text x="140" y="198" textAnchor="middle" fill="var(--muted-foreground)" fontSize="6.5" fontFamily="var(--font-mono)">Native UIKit components</text>
            <text x="140" y="210" textAnchor="middle" fill="var(--muted-foreground)" fontSize="6" fontFamily="var(--font-mono)">Swift / Obj-C runtime</text>
            <text x="140" y="225" textAnchor="middle" fill="var(--muted-foreground)" fontSize="6" fontFamily="var(--font-mono)">App Store distribution</text>
            {/* Android */}
            <rect x="280" y="166" width="160" height="68" rx="2" fill="var(--background)" stroke="var(--border)" strokeWidth="1" />
            <text x="360" y="184" textAnchor="middle" fill="var(--foreground)" fontSize="8" fontFamily="var(--font-mono)">Android</text>
            <text x="360" y="198" textAnchor="middle" fill="var(--muted-foreground)" fontSize="6.5" fontFamily="var(--font-mono)">Native View components</text>
            <text x="360" y="210" textAnchor="middle" fill="var(--muted-foreground)" fontSize="6" fontFamily="var(--font-mono)">Kotlin / Java runtime</text>
            <text x="360" y="225" textAnchor="middle" fill="var(--muted-foreground)" fontSize="6" fontFamily="var(--font-mono)">Play Store distribution</text>
            {/* Key benefit */}
            <line x1="10" y1="246" x2="490" y2="246" stroke="var(--border)" strokeWidth="0.5" />
            <rect x="10" y="252" width="480" height="18" rx="1" fill="color-mix(in oklab, var(--primary) 8%, var(--background))" stroke="var(--primary)" strokeWidth="0.75" />
            <text x="250" y="264" textAnchor="middle" fill="var(--primary)" fontSize="7" fontFamily="var(--font-mono)">one team, one codebase, two platforms — lower cost and faster delivery</text>
            <text x="10" y="274" fill="var(--muted-foreground)" fontSize="7" fontFamily="var(--font-mono)" letterSpacing="0.08em">REACT NATIVE — ARCHITECTURE OVERVIEW</text>
        </svg>
    );
}
