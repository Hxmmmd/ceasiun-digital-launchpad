export default function ThumbRNvsFlutter() {
    const rows = [
        { label: "Language", rn: "JavaScript / TypeScript", fl: "Dart" },
        { label: "Rendering", rn: "Native platform UI", fl: "Own rendering engine" },
        { label: "Visual feel", rn: "Platform-authentic", fl: "Pixel-perfect, consistent" },
        { label: "Ecosystem", rn: "Largest (NPM + React)", fl: "Growing, strong" },
        { label: "Best for", rn: "Business apps, web teams", fl: "Custom UI, multi-platform" },
    ];
    return (
        <svg role="img" aria-label="React Native vs Flutter framework comparison" viewBox="0 0 600 338" width="100%" xmlns="http://www.w3.org/2000/svg">
            <title>React Native vs Flutter</title>
            <rect width="600" height="338" fill="var(--card)" rx="4" />
            <text x="16" y="26" fill="var(--muted-foreground)" fontSize="8" fontFamily="var(--font-mono)" letterSpacing="0.08em">APP DEVELOPMENT — FRAMEWORK</text>
            <line x1="16" y1="34" x2="584" y2="34" stroke="var(--border)" strokeWidth="0.5" />
            <text x="300" y="72" textAnchor="middle" fill="var(--foreground)" fontSize="20" fontFamily="var(--font-mono)" letterSpacing="0.04em">REACT NATIVE vs FLUTTER</text>
            <text x="300" y="92" textAnchor="middle" fill="var(--muted-foreground)" fontSize="10" fontFamily="var(--font-mono)">Choosing the right cross-platform framework</text>
            <text x="250" y="112" fill="var(--primary)" fontSize="8.5" fontFamily="var(--font-mono)" letterSpacing="0.06em">REACT NATIVE</text>
            <text x="440" y="112" fill="var(--foreground)" fontSize="8.5" fontFamily="var(--font-mono)" letterSpacing="0.06em">FLUTTER</text>
            <line x1="20" y1="118" x2="580" y2="118" stroke="var(--border)" strokeWidth="0.5" />
            {rows.map((row, i) => {
                const y = 126 + i * 36;
                return (
                    <g key={row.label}>
                        <rect x="20" y={y} width="560" height="28" rx="1"
                            fill={i % 2 === 0 ? "var(--background)" : "none"} stroke="none" />
                        <text x="22" y={y + 17} fill="var(--muted-foreground)" fontSize="8.5" fontFamily="var(--font-mono)">{row.label}</text>
                        <text x="250" y={y + 17} fill="var(--primary)" fontSize="8.5" fontFamily="var(--font-mono)">{row.rn}</text>
                        <text x="440" y={y + 17} fill="var(--foreground)" fontSize="8.5" fontFamily="var(--font-mono)">{row.fl}</text>
                    </g>
                );
            })}
            <line x1="20" y1="314" x2="580" y2="314" stroke="var(--border)" strokeWidth="0.5" />
            <text x="16" y="330" fill="var(--muted-foreground)" fontSize="8" fontFamily="var(--font-mono)" letterSpacing="0.08em">APP DEVELOPMENT — FRAMEWORK SELECTION</text>
        </svg>
    );
}
