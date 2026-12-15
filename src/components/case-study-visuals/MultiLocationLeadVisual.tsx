export default function MultiLocationLeadVisual() {
    const locations = [
        { cx: 120, cy: 100, r: 14, label: "City A", leads: "24" },
        { cx: 280, cy: 70, r: 14, label: "City B", leads: "31" },
        { cx: 400, cy: 120, r: 14, label: "City C", leads: "18" },
        { cx: 80, cy: 200, r: 8, label: "Town D", leads: "9" },
        { cx: 200, cy: 180, r: 8, label: "Town E", leads: "12" },
        { cx: 350, cy: 210, r: 8, label: "Town F", leads: "7" },
        { cx: 460, cy: 190, r: 6, label: "Town G", leads: "5" },
        { cx: 170, cy: 240, r: 6, label: "Town H", leads: "4" },
        { cx: 300, cy: 250, r: 6, label: "Town I", leads: "6" },
    ];
    const hub = { cx: 250, cy: 155 };

    return (
        <svg
            role="img"
            aria-label="Multi-location lead generation geographic network diagram"
            viewBox="0 0 500 290"
            width="100%"
            xmlns="http://www.w3.org/2000/svg"
        >
            <title>Multi-Location Lead Generation</title>
            <desc>Geographic node network with locations connecting to central CRM hub</desc>

            <rect width="500" height="290" fill="var(--card)" rx="4" />
            <text x="10" y="22" fill="var(--muted-foreground)" fontSize="7" fontFamily="var(--font-mono)" letterSpacing="0.08em">LOCATION NETWORK</text>
            <line x1="10" y1="29" x2="490" y2="29" stroke="var(--border)" strokeWidth="0.5" />

            {/* Connecting lines to hub */}
            {locations.map((loc) => (
                <line
                    key={loc.label + "-line"}
                    x1={loc.cx}
                    y1={loc.cy}
                    x2={hub.cx}
                    y2={hub.cy}
                    stroke="var(--primary)"
                    strokeWidth={loc.r > 10 ? 1 : 0.5}
                    strokeDasharray={loc.r > 10 ? "0" : "3 2"}
                    opacity="0.4"
                />
            ))}

            {/* CRM Hub */}
            <circle cx={hub.cx} cy={hub.cy} r="30" fill="color-mix(in oklab, var(--primary) 15%, var(--background))" stroke="var(--primary)" strokeWidth="2" />
            <text x={hub.cx} y={hub.cy - 5} textAnchor="middle" fill="var(--primary)" fontSize="7.5" fontFamily="var(--font-mono)">CRM</text>
            <text x={hub.cx} y={hub.cy + 7} textAnchor="middle" fill="var(--primary)" fontSize="7.5" fontFamily="var(--font-mono)">HUB</text>

            {/* Location nodes */}
            {locations.map((loc) => (
                <g key={loc.label}>
                    <circle cx={loc.cx} cy={loc.cy} r={loc.r} fill="var(--background)" stroke="var(--primary)" strokeWidth={loc.r > 10 ? 1.5 : 1} opacity="0.9" />
                    {loc.r > 10 && (
                        <>
                            <text x={loc.cx} y={loc.cy + 2} textAnchor="middle" fill="var(--primary)" fontSize="6" fontFamily="var(--font-mono)">{loc.leads}</text>
                            <text x={loc.cx} y={loc.cy + loc.r + 10} textAnchor="middle" fill="var(--muted-foreground)" fontSize="5.5" fontFamily="var(--font-mono)">{loc.label}</text>
                        </>
                    )}
                </g>
            ))}

            {/* Legend */}
            <line x1="10" y1="265" x2="490" y2="265" stroke="var(--border)" strokeWidth="0.5" />
            <circle cx="20" cy="278" r="8" fill="var(--background)" stroke="var(--primary)" strokeWidth="1.5" />
            <text x="34" y="282" fill="var(--muted-foreground)" fontSize="6.5" fontFamily="var(--font-mono)">Major location (lead count shown)</text>
            <circle cx="230" cy="278" r="5" fill="var(--background)" stroke="var(--primary)" strokeWidth="1" />
            <text x="241" y="282" fill="var(--muted-foreground)" fontSize="6.5" fontFamily="var(--font-mono)">Sub-location</text>
        </svg>
    );
}
