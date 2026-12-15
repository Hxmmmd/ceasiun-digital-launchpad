export default function ReactNativeVsFlutter() {
    const rows = [
        { label: "Language", rn: "JavaScript / TypeScript", fl: "Dart" },
        { label: "Rendering", rn: "Native platform components", fl: "Own rendering engine (Impeller)" },
        { label: "Visual feel", rn: "Authentically native per platform", fl: "Pixel-perfect, cross-platform identical" },
        { label: "Performance", rn: "Strong — new Fabric arch", fl: "Strong — especially graphics-heavy" },
        { label: "Ecosystem", rn: "Largest (NPM + React ecosystem)", fl: "Growing but smaller" },
        { label: "Best for", rn: "Business apps, web team reuse", fl: "Custom UI, multi-platform (web+desktop)" },
    ];
    return (
        <svg role="img" aria-label="React Native vs Flutter comparison" viewBox="0 0 500 280" width="100%" xmlns="http://www.w3.org/2000/svg">
            <title>React Native vs Flutter</title>
            <desc>Row-by-row comparison of React Native and Flutter across language, rendering approach, visual feel, performance, ecosystem, and ideal use cases</desc>
            <rect width="500" height="280" fill="var(--card)" rx="4" />
            <text x="10" y="22" fill="var(--muted-foreground)" fontSize="7" fontFamily="var(--font-mono)" letterSpacing="0.08em">REACT NATIVE vs FLUTTER — FRAMEWORK COMPARISON</text>
            <line x1="10" y1="29" x2="490" y2="29" stroke="var(--border)" strokeWidth="0.5" />
            <text x="150" y="44" fill="var(--primary)" fontSize="7.5" fontFamily="var(--font-mono)" letterSpacing="0.06em">REACT NATIVE</text>
            <text x="335" y="44" fill="var(--foreground)" fontSize="7.5" fontFamily="var(--font-mono)" letterSpacing="0.06em">FLUTTER</text>
            <line x1="10" y1="48" x2="490" y2="48" stroke="var(--border)" strokeWidth="0.5" />
            {rows.map((row, i) => {
                const y = 56 + i * 36;
                return (
                    <g key={row.label}>
                        <rect x="10" y={y} width="490" height="30" rx="1"
                            fill={i % 2 === 0 ? "var(--background)" : "none"} stroke="none" />
                        <text x="12" y={y + 13} fill="var(--muted-foreground)" fontSize="6.5" fontFamily="var(--font-mono)">{row.label}</text>
                        <rect x="140" y={y + 2} width="168" height="22" rx="1"
                            fill="color-mix(in oklab, var(--primary) 8%, var(--background))"
                            stroke="var(--primary)" strokeWidth="0.75" />
                        <text x="224" y={y + 16} textAnchor="middle" fill="var(--primary)" fontSize="6.5" fontFamily="var(--font-mono)">{row.rn}</text>
                        <rect x="318" y={y + 2} width="168" height="22" rx="1"
                            fill="var(--background)" stroke="var(--border)" strokeWidth="0.75" />
                        <text x="402" y={y + 16} textAnchor="middle" fill="var(--foreground)" fontSize="6.5" fontFamily="var(--font-mono)">{row.fl}</text>
                    </g>
                );
            })}
            <text x="10" y="274" fill="var(--muted-foreground)" fontSize="7" fontFamily="var(--font-mono)" letterSpacing="0.08em">REACT NATIVE vs FLUTTER — FRAMEWORK DECISION</text>
        </svg>
    );
}
