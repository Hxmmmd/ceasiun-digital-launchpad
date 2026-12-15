export default function SecurityArchitectureVisual() {
    const rings = [
        { r: 120, label: "Monitoring", offset: 0 },
        { r: 92, label: "Network Perimeter", offset: 1 },
        { r: 66, label: "Access Control", offset: 2 },
        { r: 42, label: "Application Layer", offset: 3 },
        { r: 20, label: "Core Data", offset: 4, accent: true },
    ];

    return (
        <svg
            role="img"
            aria-label="Security architecture concentric rings diagram"
            viewBox="0 0 500 300"
            width="100%"
            xmlns="http://www.w3.org/2000/svg"
        >
            <title>Security Architecture</title>
            <desc>Concentric security layers from monitoring outer ring to core data at center</desc>

            <rect width="500" height="300" fill="var(--card)" rx="4" />

            {/* Concentric rings — centered at 180,150 */}
            {rings.map((ring) => (
                <circle
                    key={ring.label}
                    cx="190"
                    cy="150"
                    r={ring.r}
                    fill="none"
                    stroke={ring.accent ? "var(--primary)" : "var(--border)"}
                    strokeWidth={ring.accent ? 2 : 1}
                    opacity={ring.accent ? 1 : 0.6 + ring.offset * 0.08}
                />
            ))}

            {/* Inner fill */}
            <circle cx="190" cy="150" r="20" fill="color-mix(in oklab, var(--primary) 20%, var(--background))" />
            <text x="190" y="147" textAnchor="middle" fill="var(--primary)" fontSize="6" fontFamily="var(--font-mono)">CORE</text>
            <text x="190" y="158" textAnchor="middle" fill="var(--primary)" fontSize="6" fontFamily="var(--font-mono)">DATA</text>

            {/* Ring labels — right side */}
            {rings.slice(0, -1).map((ring, i) => (
                <g key={ring.label + "-label"}>
                    <line
                        x1={190 + ring.r - 5}
                        y1={150 - 15 + i * 5}
                        x2={320}
                        y2={80 + i * 30}
                        stroke="var(--border)"
                        strokeWidth="0.5"
                        opacity="0.5"
                    />
                    <text
                        x="325"
                        y={84 + i * 30}
                        fill="var(--muted-foreground)"
                        fontSize="7"
                        fontFamily="var(--font-mono)"
                    >
                        {ring.label}
                    </text>
                </g>
            ))}

            {/* Right panel */}
            <rect x="340" y="20" width="150" height="260" rx="2" fill="var(--background)" stroke="var(--border)" strokeWidth="1" />
            <text x="350" y="38" fill="var(--muted-foreground)" fontSize="7" fontFamily="var(--font-mono)" letterSpacing="0.08em">CONTROLS</text>
            <line x1="340" y1="45" x2="490" y2="45" stroke="var(--border)" strokeWidth="0.5" />

            {[
                "Individual identities",
                "MFA everywhere",
                "Least privilege",
                "Password manager",
                "Access logging",
                "Offboarding checklist",
                "Threat monitoring",
            ].map((item, i) => (
                <g key={item}>
                    <circle cx="353" cy={62 + i * 26} r="3" fill="var(--primary)" opacity="0.8" />
                    <text x="362" y={66 + i * 26} fill="var(--foreground)" fontSize="7" fontFamily="var(--font-mono)">{item}</text>
                </g>
            ))}

            <text x="10" y="291" fill="var(--muted-foreground)" fontSize="7" fontFamily="var(--font-mono)" letterSpacing="0.08em">SECURITY ARCHITECTURE DESIGN</text>
        </svg>
    );
}
