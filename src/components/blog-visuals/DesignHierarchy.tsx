export default function DesignHierarchy() {
    const levels = [
        { label: "MESSAGE", sub: "What needs to be communicated?", w: 460 },
        { label: "HIERARCHY", sub: "What is most important — headline, body, CTA?", w: 400 },
        { label: "COLOUR", sub: "Palette, contrast, emotional signal", w: 340 },
        { label: "TYPOGRAPHY", sub: "Typefaces, weight, size scale", w: 280 },
        { label: "SPACING & LAYOUT", sub: "Grid, whitespace, visual rhythm", w: 220 },
    ];
    return (
        <svg role="img" aria-label="Graphic design hierarchy cascade" viewBox="0 0 500 280" width="100%" xmlns="http://www.w3.org/2000/svg">
            <title>Graphic Design Hierarchy</title>
            <desc>Design decisions cascade from message through hierarchy, colour, typography, and spacing to produce clear visual communication</desc>
            <rect width="500" height="280" fill="var(--card)" rx="4" />
            <text x="10" y="22" fill="var(--muted-foreground)" fontSize="7" fontFamily="var(--font-mono)" letterSpacing="0.08em">DESIGN AS A COMMUNICATION SYSTEM</text>
            <line x1="10" y1="29" x2="490" y2="29" stroke="var(--border)" strokeWidth="0.5" />
            {levels.map((l, i) => {
                const y = 38 + i * 40;
                const x = 10 + (460 - l.w) / 2;
                const isFirst = i === 0;
                return (
                    <g key={l.label}>
                        <rect x={x} y={y} width={l.w} height="32" rx="2"
                            fill={isFirst ? "color-mix(in oklab, var(--primary) 12%, var(--background))" : "var(--background)"}
                            stroke={isFirst ? "var(--primary)" : "var(--border)"}
                            strokeWidth={isFirst ? 1.5 : 1} />
                        <text x={x + 14} y={y + 14} fill={isFirst ? "var(--primary)" : "var(--foreground)"} fontSize="7.5" fontFamily="var(--font-mono)" letterSpacing="0.06em">{l.label}</text>
                        <text x={x + 14} y={y + 26} fill="var(--muted-foreground)" fontSize="6.5" fontFamily="var(--font-mono)">{l.sub}</text>
                        {i < levels.length - 1 && (
                            <>
                                <line x1="250" y1={y + 32} x2="250" y2={y + 38} stroke="var(--border)" strokeWidth="1" />
                                <polygon points="246,36 250,40 254,36" fill="var(--border)" />
                            </>
                        )}
                    </g>
                );
            })}
            {/* Output */}
            <line x1="250" y1="238" x2="250" y2="246" stroke="var(--primary)" strokeWidth="1.5" />
            <polygon points="246,244 250,250 254,244" fill="var(--primary)" />
            <rect x="150" y="250" width="200" height="22" rx="2" fill="color-mix(in oklab, var(--primary) 12%, var(--background))" stroke="var(--primary)" strokeWidth="1.5" />
            <text x="250" y="265" textAnchor="middle" fill="var(--primary)" fontSize="7.5" fontFamily="var(--font-mono)" letterSpacing="0.06em">CLEAR VISUAL COMMUNICATION</text>
            <text x="10" y="274" fill="var(--muted-foreground)" fontSize="7" fontFamily="var(--font-mono)" letterSpacing="0.08em">GRAPHIC DESIGN — HIERARCHY FRAMEWORK</text>
        </svg>
    );
}
