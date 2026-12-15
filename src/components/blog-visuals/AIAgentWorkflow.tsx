export default function AIAgentWorkflow() {
    return (
        <svg role="img" aria-label="AI agent perception-reasoning-action loop" viewBox="0 0 500 280" width="100%" xmlns="http://www.w3.org/2000/svg">
            <title>AI Agent Workflow Loop</title>
            <desc>Four-stage AI agent loop: perceive input, reason with an AI model, act via tool calls, observe results, then loop back</desc>
            <rect width="500" height="280" fill="var(--card)" rx="4" />
            <text x="10" y="22" fill="var(--muted-foreground)" fontSize="7" fontFamily="var(--font-mono)" letterSpacing="0.08em">AI AGENT — PERCEPTION-REASONING-ACTION LOOP</text>
            <line x1="10" y1="29" x2="490" y2="29" stroke="var(--border)" strokeWidth="0.5" />

            {/* Central AI Model box */}
            <rect x="185" y="105" width="130" height="50" rx="2"
                fill="color-mix(in oklab, var(--primary) 14%, var(--background))"
                stroke="var(--primary)" strokeWidth="1.5" />
            <text x="250" y="127" textAnchor="middle" fill="var(--primary)" fontSize="8.5" fontFamily="var(--font-mono)" letterSpacing="0.06em">AI MODEL</text>
            <text x="250" y="143" textAnchor="middle" fill="var(--muted-foreground)" fontSize="6.5" fontFamily="var(--font-mono)">reason + plan</text>

            {/* PERCEIVE — top */}
            <rect x="185" y="38" width="130" height="44" rx="2" fill="var(--background)" stroke="var(--border)" strokeWidth="1" />
            <text x="250" y="57" textAnchor="middle" fill="var(--foreground)" fontSize="8" fontFamily="var(--font-mono)" letterSpacing="0.06em">PERCEIVE</text>
            <text x="250" y="71" textAnchor="middle" fill="var(--muted-foreground)" fontSize="6.5" fontFamily="var(--font-mono)">user input · context · memory</text>
            {/* arrow down from perceive to AI */}
            <line x1="250" y1="82" x2="250" y2="103" stroke="var(--primary)" strokeWidth="1.2" />
            <polygon points="246,99 250,105 254,99" fill="var(--primary)" />

            {/* ACT — right */}
            <rect x="370" y="105" width="120" height="44" rx="2" fill="var(--background)" stroke="var(--border)" strokeWidth="1" />
            <text x="430" y="124" textAnchor="middle" fill="var(--foreground)" fontSize="8" fontFamily="var(--font-mono)" letterSpacing="0.06em">ACT</text>
            <text x="430" y="138" textAnchor="middle" fill="var(--muted-foreground)" fontSize="6.5" fontFamily="var(--font-mono)">call tools · APIs · code</text>
            {/* arrow right from AI to ACT */}
            <line x1="315" y1="130" x2="368" y2="130" stroke="var(--primary)" strokeWidth="1.2" />
            <polygon points="364,126 370,130 364,134" fill="var(--primary)" />

            {/* OBSERVE — bottom */}
            <rect x="185" y="198" width="130" height="44" rx="2" fill="var(--background)" stroke="var(--border)" strokeWidth="1" />
            <text x="250" y="217" textAnchor="middle" fill="var(--foreground)" fontSize="8" fontFamily="var(--font-mono)" letterSpacing="0.06em">OBSERVE</text>
            <text x="250" y="231" textAnchor="middle" fill="var(--muted-foreground)" fontSize="6.5" fontFamily="var(--font-mono)">results · errors · feedback</text>
            {/* arrow down from AI to OBSERVE */}
            <line x1="250" y1="155" x2="250" y2="196" stroke="var(--primary)" strokeWidth="1.2" />
            <polygon points="246,192 250,198 254,192" fill="var(--primary)" />
            {/* arrow right from ACT down to OBSERVE */}
            <line x1="430" y1="149" x2="430" y2="220" stroke="var(--border)" strokeWidth="1" strokeDasharray="4 2" />
            <line x1="430" y1="220" x2="317" y2="220" stroke="var(--border)" strokeWidth="1" strokeDasharray="4 2" />
            <polygon points="321,216 315,220 321,224" fill="var(--border)" />

            {/* GOAL/DONE — left */}
            <rect x="10" y="105" width="120" height="44" rx="2" fill="var(--background)" stroke="var(--border)" strokeWidth="1" />
            <text x="70" y="124" textAnchor="middle" fill="var(--foreground)" fontSize="8" fontFamily="var(--font-mono)" letterSpacing="0.06em">GOAL CHECK</text>
            <text x="70" y="138" textAnchor="middle" fill="var(--muted-foreground)" fontSize="6.5" fontFamily="var(--font-mono)">done? respond. else loop.</text>
            {/* arrow left from OBSERVE back to GOAL */}
            <line x1="183" y1="220" x2="70" y2="220" stroke="var(--primary)" strokeWidth="1.2" />
            <line x1="70" y1="220" x2="70" y2="151" stroke="var(--primary)" strokeWidth="1.2" />
            <polygon points="66,155 70,149 74,155" fill="var(--primary)" />
            {/* loop label */}
            <text x="122" y="228" fill="var(--primary)" fontSize="6" fontFamily="var(--font-mono)" opacity="0.7">loop until done</text>

            {/* Legend bar */}
            <line x1="10" y1="258" x2="490" y2="258" stroke="var(--border)" strokeWidth="0.5" />
            <rect x="10" y="263" width="8" height="6" rx="1" fill="color-mix(in oklab, var(--primary) 14%, var(--background))" stroke="var(--primary)" strokeWidth="0.75" />
            <text x="22" y="270" fill="var(--muted-foreground)" fontSize="6.5" fontFamily="var(--font-mono)">AI model  </text>
            <rect x="78" y="263" width="8" height="6" rx="1" fill="var(--background)" stroke="var(--border)" strokeWidth="0.75" />
            <text x="90" y="270" fill="var(--muted-foreground)" fontSize="6.5" fontFamily="var(--font-mono)">agent stage</text>

            <text x="10" y="274" fill="var(--muted-foreground)" fontSize="7" fontFamily="var(--font-mono)" letterSpacing="0.08em" dy="6">AI AGENTS — AUTONOMOUS LOOP ARCHITECTURE</text>
        </svg>
    );
}
