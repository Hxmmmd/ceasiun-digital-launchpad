export default function AiSupportSystemVisual() {
    return (
        <svg
            role="img"
            aria-label="AI customer support conversation flow diagram"
            viewBox="0 0 500 300"
            width="100%"
            xmlns="http://www.w3.org/2000/svg"
        >
            <title>AI Customer Support System</title>
            <desc>Conversation flow from user message through knowledge retrieval to AI response with human escalation path</desc>

            <rect width="500" height="300" fill="var(--card)" rx="4" />

            {/* User message bubble */}
            <rect x="10" y="30" width="140" height="50" rx="6" fill="var(--background)" stroke="var(--border)" strokeWidth="1" />
            <text x="20" y="50" fill="var(--muted-foreground)" fontSize="6.5" fontFamily="var(--font-mono)">USER INQUIRY</text>
            <text x="20" y="64" fill="var(--foreground)" fontSize="7" fontFamily="var(--font-mono)">"What is your pricing</text>
            <text x="20" y="74" fill="var(--foreground)" fontSize="7" fontFamily="var(--font-mono)">for a 10-person team?"</text>
            {/* tail */}
            <polygon points="80,80 90,80 85,88" fill="var(--border)" />

            {/* Arrow to knowledge retrieval */}
            <line x1="150" y1="55" x2="195" y2="55" stroke="var(--primary)" strokeWidth="1.5" />
            <polygon points="195,51 203,55 195,59" fill="var(--primary)" />

            {/* Knowledge retrieval box */}
            <rect x="203" y="30" width="120" height="50" rx="2" fill="color-mix(in oklab, var(--primary) 10%, var(--background))" stroke="var(--primary)" strokeWidth="1.5" />
            <text x="263" y="49" textAnchor="middle" fill="var(--primary)" fontSize="7.5" fontFamily="var(--font-mono)">KNOWLEDGE</text>
            <text x="263" y="62" textAnchor="middle" fill="var(--primary)" fontSize="7.5" fontFamily="var(--font-mono)">RETRIEVAL</text>
            <text x="263" y="74" textAnchor="middle" fill="var(--muted-foreground)" fontSize="6" fontFamily="var(--font-mono)">RAG · vector search</text>

            {/* Knowledge base stack */}
            <line x1="263" y1="80" x2="263" y2="120" stroke="var(--primary)" strokeWidth="0.75" strokeDasharray="3 2" />
            {[0, 1, 2].map((i) => (
                <rect key={i} x={225 + i * 2} y={120 + i * 4} width="76" height="18" rx="1" fill="var(--background)" stroke="var(--border)" strokeWidth="0.75" opacity={1 - i * 0.2} />
            ))}
            <text x="263" y="132" textAnchor="middle" fill="var(--muted-foreground)" fontSize="6" fontFamily="var(--font-mono)">Knowledge Base</text>

            {/* Low confidence branch — escalation */}
            <line x1="323" y1="43" x2="380" y2="43" stroke="var(--border)" strokeWidth="1" strokeDasharray="3 2" />
            <rect x="380" y="20" width="110" height="50" rx="2" fill="var(--background)" stroke="var(--border)" strokeWidth="1" />
            <text x="435" y="38" textAnchor="middle" fill="var(--muted-foreground)" fontSize="6.5" fontFamily="var(--font-mono)">LOW CONFIDENCE</text>
            <text x="435" y="51" textAnchor="middle" fill="var(--foreground)" fontSize="7" fontFamily="var(--font-mono)">→ Human Agent</text>
            <text x="435" y="63" textAnchor="middle" fill="var(--muted-foreground)" fontSize="6" fontFamily="var(--font-mono)">escalation trigger</text>

            {/* Arrow to AI response */}
            <line x1="323" y1="65" x2="368" y2="140" stroke="var(--primary)" strokeWidth="1.5" />
            <polygon points="364,138 368,146 372,138" fill="var(--primary)" />

            {/* AI response bubble */}
            <rect x="260" y="150" width="150" height="60" rx="6" fill="color-mix(in oklab, var(--primary) 8%, var(--background))" stroke="var(--primary)" strokeWidth="1" />
            <text x="270" y="168" fill="var(--primary)" fontSize="6.5" fontFamily="var(--font-mono)">AI RESPONSE</text>
            <text x="270" y="183" fill="var(--foreground)" fontSize="7" fontFamily="var(--font-mono)">"For a 10-person team,</text>
            <text x="270" y="196" fill="var(--foreground)" fontSize="7" fontFamily="var(--font-mono)">our plan starts at..."</text>
            {/* tail */}
            <polygon points="310,210 320,210 315,218" fill="color-mix(in oklab, var(--primary) 8%, var(--background))" />

            {/* Lead scoring */}
            <rect x="10" y="180" width="200" height="80" rx="2" fill="var(--background)" stroke="var(--border)" strokeWidth="1" />
            <text x="20" y="198" fill="var(--muted-foreground)" fontSize="7" fontFamily="var(--font-mono)" letterSpacing="0.06em">LEAD QUALIFICATION SCORE</text>
            <line x1="20" y1="204" x2="200" y2="204" stroke="var(--border)" strokeWidth="0.5" />
            {[
                { label: "Team size 10+", score: 85 },
                { label: "Timeline: now", score: 90 },
                { label: "Budget: stated", score: 80 },
            ].map((s, i) => (
                <g key={s.label}>
                    <text x="20" y={221 + i * 16} fill="var(--muted-foreground)" fontSize="6.5" fontFamily="var(--font-mono)">{s.label}</text>
                    <rect x="130" y={214 + i * 16} width="60" height="7" rx="1" fill="var(--background)" stroke="var(--border)" strokeWidth="0.5" />
                    <rect x="130" y={214 + i * 16} width={60 * s.score / 100} height="7" rx="1" fill="var(--primary)" opacity="0.7" />
                </g>
            ))}

            <text x="10" y="276" fill="var(--muted-foreground)" fontSize="7" fontFamily="var(--font-mono)" letterSpacing="0.08em">AI SUPPORT SYSTEM ARCHITECTURE</text>
        </svg>
    );
}
