export default function ThumbGraphicDesign() {
    const steps = ["MESSAGE", "HIERARCHY", "COLOUR", "TYPE", "SPACING", "OUTPUT"];
    return (
        <svg role="img" aria-label="Graphic design hierarchy cascade" viewBox="0 0 600 338" width="100%" xmlns="http://www.w3.org/2000/svg">
            <title>Graphic Design Hierarchy</title>
            <rect width="600" height="338" fill="var(--card)" rx="4" />
            <text x="16" y="26" fill="var(--muted-foreground)" fontSize="8" fontFamily="var(--font-mono)" letterSpacing="0.08em">GRAPHIC DESIGNING</text>
            <line x1="16" y1="34" x2="584" y2="34" stroke="var(--border)" strokeWidth="0.5" />
            <text x="300" y="78" textAnchor="middle" fill="var(--foreground)" fontSize="22" fontFamily="var(--font-mono)" letterSpacing="0.04em">DESIGN HIERARCHY</text>
            <text x="300" y="98" textAnchor="middle" fill="var(--muted-foreground)" fontSize="10" fontFamily="var(--font-mono)">Great design follows a clear sequence</text>
            {steps.map((step, i) => {
                const x = 20 + i * 95;
                const isFirst = i === 0;
                const isLast = i === steps.length - 1;
                return (
                    <g key={step}>
                        <rect x={x} y="118" width="84" height="140" rx="2"
                            fill={isFirst ? "color-mix(in oklab, var(--primary) 12%, var(--background))" : isLast ? "var(--background)" : "var(--background)"}
                            stroke={isFirst ? "var(--primary)" : isLast ? "var(--border)" : "var(--border)"}
                            strokeWidth={isFirst ? 1.5 : 1}
                            opacity={1 - i * 0.06} />
                        <text x={x + 42} y="140" textAnchor="middle" fill={isFirst ? "var(--primary)" : "var(--foreground)"} fontSize="8" fontFamily="var(--font-mono)" letterSpacing="0.06em">{step}</text>
                        {!isLast && (
                            <>
                                <line x1={x + 84} y1="188" x2={x + 93} y2="188" stroke="var(--border)" strokeWidth="1" />
                                <polygon points={`${x + 89},184 ${x + 95},188 ${x + 89},192`} fill="var(--border)" />
                            </>
                        )}
                    </g>
                );
            })}
            <text x="16" y="330" fill="var(--muted-foreground)" fontSize="8" fontFamily="var(--font-mono)" letterSpacing="0.08em">GRAPHIC DESIGN — DESIGN HIERARCHY</text>
        </svg>
    );
}
