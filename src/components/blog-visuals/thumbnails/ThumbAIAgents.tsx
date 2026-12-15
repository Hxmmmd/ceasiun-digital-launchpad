export default function ThumbAIAgents() {
    return (
        <svg role="img" aria-label="AI agents business guide — perception reasoning action loop" viewBox="0 0 600 338" width="100%" xmlns="http://www.w3.org/2000/svg">
            <title>AI Agents Business Guide</title>
            <rect width="600" height="338" fill="var(--card)" rx="4" />
            <text x="16" y="26" fill="var(--muted-foreground)" fontSize="8" fontFamily="var(--font-mono)" letterSpacing="0.08em">AI / AUTOMATION — AGENTS</text>
            <line x1="16" y1="34" x2="584" y2="34" stroke="var(--border)" strokeWidth="0.5" />
            <text x="300" y="72" textAnchor="middle" fill="var(--foreground)" fontSize="22" fontFamily="var(--font-mono)" letterSpacing="0.04em">AI AGENTS</text>
            <text x="300" y="92" textAnchor="middle" fill="var(--muted-foreground)" fontSize="10" fontFamily="var(--font-mono)">How businesses are using autonomous AI in 2026</text>
            {/* center AI box */}
            <rect x="220" y="134" width="160" height="56" rx="2"
                fill="color-mix(in oklab, var(--primary) 14%, var(--background))"
                stroke="var(--primary)" strokeWidth="1.5" />
            <text x="300" y="158" textAnchor="middle" fill="var(--primary)" fontSize="13" fontFamily="var(--font-mono)" letterSpacing="0.06em">AI MODEL</text>
            <text x="300" y="176" textAnchor="middle" fill="var(--muted-foreground)" fontSize="8" fontFamily="var(--font-mono)">reason + plan + decide</text>
            {/* PERCEIVE top */}
            <rect x="220" y="68" width="160" height="40" rx="2" fill="var(--background)" stroke="var(--border)" strokeWidth="1" />
            <text x="300" y="93" textAnchor="middle" fill="var(--foreground)" fontSize="10" fontFamily="var(--font-mono)">PERCEIVE</text>
            <line x1="300" y1="108" x2="300" y2="132" stroke="var(--primary)" strokeWidth="1.2" />
            <polygon points="296,128 300,134 304,128" fill="var(--primary)" />
            {/* ACT right */}
            <rect x="440" y="140" width="130" height="40" rx="2" fill="var(--background)" stroke="var(--border)" strokeWidth="1" />
            <text x="505" y="165" textAnchor="middle" fill="var(--foreground)" fontSize="10" fontFamily="var(--font-mono)">ACT</text>
            <line x1="380" y1="162" x2="438" y2="162" stroke="var(--primary)" strokeWidth="1.2" />
            <polygon points="434,158 440,162 434,166" fill="var(--primary)" />
            {/* OBSERVE bottom */}
            <rect x="220" y="224" width="160" height="40" rx="2" fill="var(--background)" stroke="var(--border)" strokeWidth="1" />
            <text x="300" y="249" textAnchor="middle" fill="var(--foreground)" fontSize="10" fontFamily="var(--font-mono)">OBSERVE</text>
            <line x1="300" y1="190" x2="300" y2="222" stroke="var(--primary)" strokeWidth="1.2" />
            <polygon points="296,218 300,224 304,218" fill="var(--primary)" />
            {/* GOAL left */}
            <rect x="30" y="140" width="130" height="40" rx="2" fill="var(--background)" stroke="var(--border)" strokeWidth="1" />
            <text x="95" y="165" textAnchor="middle" fill="var(--foreground)" fontSize="10" fontFamily="var(--font-mono)">GOAL</text>
            <line x1="300" y1="244" x2="95" y2="244" stroke="var(--primary)" strokeWidth="1" strokeDasharray="4 2" />
            <line x1="95" y1="244" x2="95" y2="182" stroke="var(--primary)" strokeWidth="1" strokeDasharray="4 2" />
            <polygon points="91,186 95,180 99,186" fill="var(--primary)" />
            <text x="300" y="284" textAnchor="middle" fill="var(--muted-foreground)" fontSize="8" fontFamily="var(--font-mono)">loops until goal is achieved</text>
            <text x="16" y="330" fill="var(--muted-foreground)" fontSize="8" fontFamily="var(--font-mono)" letterSpacing="0.08em">AI AGENTS — AUTONOMOUS LOOP</text>
        </svg>
    );
}
