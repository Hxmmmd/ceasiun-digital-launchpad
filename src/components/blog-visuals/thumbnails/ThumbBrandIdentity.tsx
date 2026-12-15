export default function ThumbBrandIdentity() {
    const components = ["Logo", "Typography", "Colour Palette", "Visual Language", "Voice & Tone", "Usage Guidelines"];
    return (
        <svg role="img" aria-label="Brand identity system components" viewBox="0 0 600 338" width="100%" xmlns="http://www.w3.org/2000/svg">
            <title>Brand Identity System</title>
            <rect width="600" height="338" fill="var(--card)" rx="4" />
            <text x="16" y="26" fill="var(--muted-foreground)" fontSize="8" fontFamily="var(--font-mono)" letterSpacing="0.08em">BRANDING — IDENTITY SYSTEM</text>
            <line x1="16" y1="34" x2="584" y2="34" stroke="var(--border)" strokeWidth="0.5" />
            <text x="300" y="72" textAnchor="middle" fill="var(--foreground)" fontSize="22" fontFamily="var(--font-mono)" letterSpacing="0.04em">BRAND IDENTITY SYSTEM</text>
            <text x="300" y="92" textAnchor="middle" fill="var(--muted-foreground)" fontSize="10" fontFamily="var(--font-mono)">Six components of a complete brand identity</text>
            {components.map((comp, i) => {
                const col = i % 3;
                const row = Math.floor(i / 3);
                const x = 30 + col * 183;
                const y = 108 + row * 86;
                const isFirst = i === 0;
                return (
                    <g key={comp}>
                        <rect x={x} y={y} width="168" height="70" rx="2"
                            fill={isFirst ? "color-mix(in oklab, var(--primary) 12%, var(--background))" : "var(--background)"}
                            stroke={isFirst ? "var(--primary)" : "var(--border)"}
                            strokeWidth={isFirst ? 1.5 : 1} />
                        <text x={x + 84} y={y + 38} textAnchor="middle" fill={isFirst ? "var(--primary)" : "var(--foreground)"} fontSize="11" fontFamily="var(--font-mono)">{comp}</text>
                    </g>
                );
            })}
            {/* Result */}
            <rect x="30" y="286" width="540" height="22" rx="1"
                fill="color-mix(in oklab, var(--primary) 8%, var(--background))"
                stroke="var(--primary)" strokeWidth="0.75" />
            <text x="300" y="301" textAnchor="middle" fill="var(--primary)" fontSize="9" fontFamily="var(--font-mono)">Consistent brand recognition across every touchpoint</text>
            <text x="16" y="330" fill="var(--muted-foreground)" fontSize="8" fontFamily="var(--font-mono)" letterSpacing="0.08em">BRANDING — IDENTITY SYSTEM ARCHITECTURE</text>
        </svg>
    );
}
