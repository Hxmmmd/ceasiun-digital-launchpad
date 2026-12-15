export default function CrmConsolidationVisual() {
    const columns = [
        { label: "PROSPECT", cards: 4 },
        { label: "QUALIFIED", cards: 3 },
        { label: "PROPOSAL", cards: 2 },
        { label: "NEGOTIATION", cards: 2 },
        { label: "WON", cards: 1, accent: true },
    ];

    return (
        <svg
            role="img"
            aria-label="CRM sales pipeline kanban visualization"
            viewBox="0 0 500 300"
            width="100%"
            xmlns="http://www.w3.org/2000/svg"
        >
            <title>CRM Data Consolidation</title>
            <desc>Sales pipeline Kanban columns from Prospect through to Won opportunities</desc>

            <rect width="500" height="300" fill="var(--card)" rx="4" />

            {columns.map((col, ci) => {
                const x = 10 + ci * 98;
                return (
                    <g key={col.label}>
                        {/* Column header */}
                        <rect
                            x={x}
                            y="10"
                            width="88"
                            height="24"
                            rx="2"
                            fill={col.accent ? "color-mix(in oklab, var(--primary) 20%, var(--background))" : "var(--background)"}
                            stroke={col.accent ? "var(--primary)" : "var(--border)"}
                            strokeWidth={col.accent ? 1.5 : 0.75}
                        />
                        <text
                            x={x + 44}
                            y="26"
                            textAnchor="middle"
                            fill={col.accent ? "var(--primary)" : "var(--muted-foreground)"}
                            fontSize="6.5"
                            fontFamily="var(--font-mono)"
                            letterSpacing="0.07em"
                        >
                            {col.label}
                        </text>

                        {/* Count badge */}
                        <text
                            x={x + 44}
                            y="52"
                            textAnchor="middle"
                            fill={col.accent ? "var(--primary)" : "var(--muted-foreground)"}
                            fontSize="18"
                            fontFamily="var(--font-mono)"
                        >
                            {col.cards}
                        </text>

                        {/* Card stacks */}
                        {Array.from({ length: col.cards }).map((_, i) => (
                            <rect
                                key={i}
                                x={x + 4 + i * 2}
                                y={80 + i * 8}
                                width={80 - i * 4}
                                height="30"
                                rx="2"
                                fill="var(--background)"
                                stroke={col.accent ? "var(--primary)" : "var(--border)"}
                                strokeWidth={col.accent ? 1 : 0.75}
                                opacity={1 - i * 0.15}
                            />
                        ))}

                        {/* Top card detail lines */}
                        <line x1={x + 10} y1="93" x2={x + 60} y2="93" stroke={col.accent ? "var(--primary)" : "var(--border)"} strokeWidth="0.75" opacity="0.6" />
                        <line x1={x + 10} y1="100" x2={x + 46} y2="100" stroke="var(--border)" strokeWidth="0.75" opacity="0.4" />
                    </g>
                );
            })}

            {/* Pipeline value label */}
            <line x1="10" y1="230" x2="490" y2="230" stroke="var(--border)" strokeWidth="0.5" />
            <text x="10" y="246" fill="var(--muted-foreground)" fontSize="7" fontFamily="var(--font-mono)" letterSpacing="0.06em">PIPELINE VISIBILITY</text>
            <rect x="10" y="252" width="470" height="20" rx="1" fill="var(--background)" stroke="var(--border)" strokeWidth="0.5" />
            <rect x="10" y="252" width="230" height="20" rx="1" fill="var(--primary)" opacity="0.3" />
            <rect x="10" y="252" width="130" height="20" rx="1" fill="var(--primary)" opacity="0.5" />
            <text x="20" y="265" fill="var(--muted-foreground)" fontSize="6" fontFamily="var(--font-mono)">weighted pipeline value</text>

            <text x="10" y="291" fill="var(--muted-foreground)" fontSize="7" fontFamily="var(--font-mono)" letterSpacing="0.08em">CRM PIPELINE MANAGEMENT</text>
        </svg>
    );
}
