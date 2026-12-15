export default function BrandIdentitySystem() {
    const components = [
        { label: "LOGO", sub: "mark + wordmark variants" },
        { label: "TYPOGRAPHY", sub: "headline + body typefaces" },
        { label: "COLOUR", sub: "palette with precise values" },
        { label: "VISUAL LANGUAGE", sub: "imagery, illustration style" },
        { label: "VOICE & TONE", sub: "how the brand speaks" },
        { label: "GUIDELINES", sub: "rules for consistent use" },
    ];
    return (
        <svg role="img" aria-label="Brand identity system components" viewBox="0 0 500 280" width="100%" xmlns="http://www.w3.org/2000/svg">
            <title>Brand Identity System</title>
            <desc>Six components of a complete brand identity system: logo, typography, colour, visual language, voice and tone, and usage guidelines</desc>
            <rect width="500" height="280" fill="var(--card)" rx="4" />
            <text x="10" y="22" fill="var(--muted-foreground)" fontSize="7" fontFamily="var(--font-mono)" letterSpacing="0.08em">BRAND IDENTITY SYSTEM — COMPONENTS</text>
            <line x1="10" y1="29" x2="490" y2="29" stroke="var(--border)" strokeWidth="0.5" />
            {components.map((c, i) => {
                const col = i % 3;
                const row = Math.floor(i / 3);
                const x = 10 + col * 162;
                const y = 38 + row * 90;
                const isCenter = i === 2;
                return (
                    <g key={c.label}>
                        <rect x={x} y={y} width="150" height="76" rx="2"
                            fill={isCenter ? "color-mix(in oklab, var(--primary) 12%, var(--background))" : "var(--background)"}
                            stroke={isCenter ? "var(--primary)" : "var(--border)"}
                            strokeWidth={isCenter ? 1.5 : 1} />
                        <text x={x + 12} y={y + 24} fill={isCenter ? "var(--primary)" : "var(--foreground)"} fontSize="8" fontFamily="var(--font-mono)" letterSpacing="0.06em">{c.label}</text>
                        <line x1={x + 10} y1={y + 32} x2={x + 140} y2={y + 32} stroke={isCenter ? "var(--primary)" : "var(--border)"} strokeWidth="0.5" />
                        <text x={x + 12} y={y + 48} fill="var(--muted-foreground)" fontSize="6.5" fontFamily="var(--font-mono)">{c.sub}</text>
                    </g>
                );
            })}
            {/* Result */}
            <rect x="10" y="224" width="480" height="30" rx="2" fill="color-mix(in oklab, var(--primary) 8%, var(--background))" stroke="var(--primary)" strokeWidth="1" />
            <text x="250" y="238" textAnchor="middle" fill="var(--primary)" fontSize="8" fontFamily="var(--font-mono)" letterSpacing="0.06em">CONSISTENT BRAND RECOGNITION ACROSS EVERY TOUCHPOINT</text>
            <text x="250" y="250" textAnchor="middle" fill="var(--muted-foreground)" fontSize="6.5" fontFamily="var(--font-mono)">website · social · campaigns · presentations · real-world materials</text>
            <text x="10" y="274" fill="var(--muted-foreground)" fontSize="7" fontFamily="var(--font-mono)" letterSpacing="0.08em">BRAND IDENTITY — SYSTEM ARCHITECTURE</text>
        </svg>
    );
}
