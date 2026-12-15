export default function B2bPlatformVisual() {
    return (
        <svg
            role="img"
            aria-label="B2B digital platform information architecture tree"
            viewBox="0 0 500 300"
            width="100%"
            xmlns="http://www.w3.org/2000/svg"
        >
            <title>B2B Digital Platform</title>
            <desc>Website information architecture tree from homepage through service categories to individual pages</desc>

            <rect width="500" height="300" fill="var(--card)" rx="4" />
            <text x="10" y="22" fill="var(--muted-foreground)" fontSize="7" fontFamily="var(--font-mono)" letterSpacing="0.08em">INFORMATION ARCHITECTURE</text>
            <line x1="10" y1="29" x2="490" y2="29" stroke="var(--border)" strokeWidth="0.5" />

            {/* Root — homepage */}
            <rect x="185" y="38" width="130" height="34" rx="2" fill="color-mix(in oklab, var(--primary) 12%, var(--background))" stroke="var(--primary)" strokeWidth="1.5" />
            <text x="250" y="52" textAnchor="middle" fill="var(--primary)" fontSize="8" fontFamily="var(--font-mono)">Homepage</text>
            <text x="250" y="64" textAnchor="middle" fill="var(--muted-foreground)" fontSize="6" fontFamily="var(--font-mono)">3 buyer entry paths</text>

            {/* Level 2 — categories */}
            {[
                { x: 20, label: "By Problem", sub: "need help with..." },
                { x: 140, label: "By Sector", sub: "I work in..." },
                { x: 265, label: "By Service", sub: "I need..." },
                { x: 385, label: "About / Trust", sub: "who are you?" },
            ].map((node) => (
                <g key={node.label}>
                    <line x1={node.x + 55} y1="72" x2="250" y2="72" stroke="var(--border)" strokeWidth="0.75" opacity="0.6" />
                    <line x1={node.x + 55} y1="72" x2={node.x + 55} y2="90" stroke="var(--border)" strokeWidth="0.75" />
                    <rect x={node.x} y="90" width="110" height="34" rx="2" fill="var(--background)" stroke="var(--border)" strokeWidth="1" />
                    <text x={node.x + 55} y="104" textAnchor="middle" fill="var(--foreground)" fontSize="7.5" fontFamily="var(--font-mono)">{node.label}</text>
                    <text x={node.x + 55} y="116" textAnchor="middle" fill="var(--muted-foreground)" fontSize="6" fontFamily="var(--font-mono)">{node.sub}</text>
                </g>
            ))}

            {/* Level 3 — service pages */}
            {[
                { parent: 75, label: "Consulting" },
                { parent: 75, label: "Advisory", dy: 1 },
                { parent: 195, label: "Finance" },
                { parent: 195, label: "Healthcare", dy: 1 },
                { parent: 195, label: "Tech", dy: 2 },
                { parent: 320, label: "Service A" },
                { parent: 320, label: "Service B", dy: 1 },
                { parent: 440, label: "Team" },
                { parent: 440, label: "Case Studies", dy: 1 },
            ].map((node, i) => {
                const baseX = node.parent - 42;
                const dy = (node.dy || 0) * 38;
                return (
                    <g key={i}>
                        <line x1={node.parent} y1="124" x2={node.parent} y2={170 + dy} stroke="var(--border)" strokeWidth="0.5" opacity="0.5" />
                        <rect x={baseX} y={170 + dy} width="84" height="24" rx="1" fill="var(--background)" stroke="var(--border)" strokeWidth="0.5" />
                        <text x={node.parent} y={185 + dy} textAnchor="middle" fill="var(--muted-foreground)" fontSize="6.5" fontFamily="var(--font-mono)">{node.label}</text>
                    </g>
                );
            })}

            {/* CTA flow */}
            <line x1="10" y1="254" x2="490" y2="254" stroke="var(--border)" strokeWidth="0.5" />
            <text x="10" y="268" fill="var(--muted-foreground)" fontSize="7" fontFamily="var(--font-mono)" letterSpacing="0.06em">CONVERSION FLOW</text>
            <rect x="10" y="274" width="470" height="16" rx="1" fill="var(--background)" stroke="var(--border)" strokeWidth="0.5" />
            {["Awareness", "Interest", "Evaluation", "Intent", "Enquiry"].map((stage, i) => (
                <g key={stage}>
                    <rect x={12 + i * 94} y="275" width="88" height="14" rx="1" fill={i === 4 ? "var(--primary)" : "none"} opacity={0.3 + i * 0.15} />
                    <text x={56 + i * 94} y="285" textAnchor="middle" fill={i === 4 ? "var(--primary)" : "var(--muted-foreground)"} fontSize="6" fontFamily="var(--font-mono)">{stage}</text>
                </g>
            ))}
        </svg>
    );
}
