export default function MobileAppDecision() {
    return (
        <svg role="img" aria-label="Mobile app decision framework" viewBox="0 0 500 280" width="100%" xmlns="http://www.w3.org/2000/svg">
            <title>When Does Your Business Need a Mobile App?</title>
            <desc>Decision framework showing repeat-use and native-feature requirements leading to app vs website recommendation</desc>
            <rect width="500" height="280" fill="var(--card)" rx="4" />
            <text x="10" y="22" fill="var(--muted-foreground)" fontSize="7" fontFamily="var(--font-mono)" letterSpacing="0.08em">MOBILE APP DECISION FRAMEWORK</text>
            <line x1="10" y1="29" x2="490" y2="29" stroke="var(--border)" strokeWidth="0.5" />
            {/* Root question */}
            <rect x="150" y="38" width="200" height="38" rx="2" fill="color-mix(in oklab, var(--primary) 12%, var(--background))" stroke="var(--primary)" strokeWidth="1.5" />
            <text x="250" y="54" textAnchor="middle" fill="var(--primary)" fontSize="8" fontFamily="var(--font-mono)">DO CUSTOMERS RETURN</text>
            <text x="250" y="68" textAnchor="middle" fill="var(--primary)" fontSize="8" fontFamily="var(--font-mono)">FREQUENTLY?</text>
            {/* Yes branch */}
            <line x1="200" y1="76" x2="130" y2="110" stroke="var(--border)" strokeWidth="1" />
            <polygon points="126,108 130,116 134,108" fill="var(--border)" />
            <text x="145" y="98" fill="var(--muted-foreground)" fontSize="6.5" fontFamily="var(--font-mono)">YES</text>
            {/* No branch */}
            <line x1="300" y1="76" x2="370" y2="110" stroke="var(--border)" strokeWidth="1" />
            <polygon points="366,108 370,116 374,108" fill="var(--border)" />
            <text x="345" y="98" fill="var(--muted-foreground)" fontSize="6.5" fontFamily="var(--font-mono)">NO</text>
            {/* Yes child */}
            <rect x="60" y="116" width="180" height="38" rx="2" fill="var(--background)" stroke="var(--border)" strokeWidth="1" />
            <text x="150" y="132" textAnchor="middle" fill="var(--foreground)" fontSize="7.5" fontFamily="var(--font-mono)">NEED DEVICE FEATURES</text>
            <text x="150" y="146" textAnchor="middle" fill="var(--muted-foreground)" fontSize="6.5" fontFamily="var(--font-mono)">camera / GPS / push / offline</text>
            {/* Yes-Yes branch */}
            <line x1="110" y1="154" x2="80" y2="185" stroke="var(--border)" strokeWidth="1" />
            <polygon points="76,183 80,191 84,183" fill="var(--border)" />
            <text x="82" y="175" fill="var(--muted-foreground)" fontSize="6.5" fontFamily="var(--font-mono)">YES</text>
            {/* Yes-No branch */}
            <line x1="190" y1="154" x2="220" y2="185" stroke="var(--border)" strokeWidth="1" />
            <polygon points="216,183 220,191 224,183" fill="var(--border)" />
            <text x="203" y="175" fill="var(--muted-foreground)" fontSize="6.5" fontFamily="var(--font-mono)">NO</text>
            {/* Build App */}
            <rect x="30" y="191" width="120" height="52" rx="2" fill="color-mix(in oklab, var(--primary) 12%, var(--background))" stroke="var(--primary)" strokeWidth="1.5" />
            <text x="90" y="210" textAnchor="middle" fill="var(--primary)" fontSize="8" fontFamily="var(--font-mono)" letterSpacing="0.06em">BUILD AN APP</text>
            <text x="90" y="223" textAnchor="middle" fill="var(--muted-foreground)" fontSize="6.5" fontFamily="var(--font-mono)">React Native</text>
            <text x="90" y="235" textAnchor="middle" fill="var(--muted-foreground)" fontSize="6.5" fontFamily="var(--font-mono)">iOS + Android</text>
            {/* PWA */}
            <rect x="170" y="191" width="120" height="52" rx="2" fill="var(--background)" stroke="var(--border)" strokeWidth="1" />
            <text x="230" y="210" textAnchor="middle" fill="var(--foreground)" fontSize="8" fontFamily="var(--font-mono)">MOBILE WEB</text>
            <text x="230" y="223" textAnchor="middle" fill="var(--muted-foreground)" fontSize="6.5" fontFamily="var(--font-mono)">Progressive Web App</text>
            <text x="230" y="235" textAnchor="middle" fill="var(--muted-foreground)" fontSize="6.5" fontFamily="var(--font-mono)">or responsive site</text>
            {/* No child — website */}
            <rect x="310" y="116" width="170" height="52" rx="2" fill="var(--background)" stroke="var(--border)" strokeWidth="1" />
            <text x="395" y="135" textAnchor="middle" fill="var(--foreground)" fontSize="8" fontFamily="var(--font-mono)">WEBSITE FIRST</text>
            <text x="395" y="150" textAnchor="middle" fill="var(--muted-foreground)" fontSize="6.5" fontFamily="var(--font-mono)">Focus on SEO, speed</text>
            <text x="395" y="162" textAnchor="middle" fill="var(--muted-foreground)" fontSize="6.5" fontFamily="var(--font-mono)">and clear conversion</text>
            <text x="10" y="274" fill="var(--muted-foreground)" fontSize="7" fontFamily="var(--font-mono)" letterSpacing="0.08em">MOBILE APP DECISION FRAMEWORK</text>
        </svg>
    );
}
