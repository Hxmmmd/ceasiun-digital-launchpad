export default function LogisticsSaasVisual() {
    return (
        <svg
            role="img"
            aria-label="Logistics SaaS platform dashboard wireframe"
            viewBox="0 0 500 300"
            width="100%"
            xmlns="http://www.w3.org/2000/svg"
        >
            <title>Logistics SaaS Platform</title>
            <desc>Fleet tracking dashboard with shipment list, route network, and status panel</desc>

            <rect width="500" height="300" fill="var(--card)" rx="4" />

            {/* Left sidebar — shipment list */}
            <rect x="10" y="10" width="130" height="280" rx="2" fill="var(--background)" stroke="var(--border)" strokeWidth="1" />
            <text x="20" y="30" fill="var(--muted-foreground)" fontSize="7" fontFamily="var(--font-mono)" letterSpacing="0.08em">SHIPMENTS</text>
            <line x1="10" y1="38" x2="140" y2="38" stroke="var(--border)" strokeWidth="0.5" />

            {/* Shipment rows */}
            {[0,1,2,3,4,5].map((i) => (
                <g key={i} transform={`translate(0, ${i * 36})`}>
                    <rect x="18" y="46" width="114" height="28" rx="1" fill={i === 1 ? "color-mix(in oklab, var(--primary) 10%, var(--background))" : "var(--card)"} stroke="var(--border)" strokeWidth="0.5" />
                    <text x="27" y="58" fill={i === 1 ? "var(--primary)" : "var(--foreground)"} fontSize="7" fontFamily="var(--font-mono)">SHP-{(i + 1).toString().padStart(3, "0")}</text>
                    <circle cx="118" cy="60" r="4" fill={["var(--primary)","var(--primary)","var(--muted-foreground)","var(--muted-foreground)","var(--muted-foreground)","var(--muted-foreground)"][i]} opacity="0.8" />
                </g>
            ))}

            {/* Center — route network */}
            <rect x="150" y="10" width="210" height="280" rx="2" fill="var(--background)" stroke="var(--border)" strokeWidth="1" />
            <text x="160" y="30" fill="var(--muted-foreground)" fontSize="7" fontFamily="var(--font-mono)" letterSpacing="0.08em">ROUTE NETWORK</text>
            <line x1="150" y1="38" x2="360" y2="38" stroke="var(--border)" strokeWidth="0.5" />

            {/* Route nodes */}
            <circle cx="200" cy="100" r="8" fill="var(--primary)" opacity="0.9" />
            <circle cx="310" cy="80" r="6" fill="var(--primary)" opacity="0.6" />
            <circle cx="260" cy="160" r="10" fill="var(--primary)" opacity="1" />
            <circle cx="190" cy="210" r="5" fill="var(--primary)" opacity="0.5" />
            <circle cx="330" cy="200" r="5" fill="var(--primary)" opacity="0.5" />
            <circle cx="240" cy="250" r="4" fill="var(--primary)" opacity="0.4" />

            {/* Route lines */}
            <line x1="200" y1="100" x2="310" y2="80" stroke="var(--primary)" strokeWidth="1" opacity="0.4" />
            <line x1="200" y1="100" x2="260" y2="160" stroke="var(--primary)" strokeWidth="1.5" opacity="0.7" />
            <line x1="310" y1="80" x2="260" y2="160" stroke="var(--primary)" strokeWidth="1" opacity="0.4" />
            <line x1="260" y1="160" x2="190" y2="210" stroke="var(--primary)" strokeWidth="1" opacity="0.4" />
            <line x1="260" y1="160" x2="330" y2="200" stroke="var(--primary)" strokeWidth="1" opacity="0.4" />
            <line x1="190" y1="210" x2="240" y2="250" stroke="var(--primary)" strokeWidth="0.75" opacity="0.3" />

            {/* Right panel — status */}
            <rect x="370" y="10" width="120" height="280" rx="2" fill="var(--background)" stroke="var(--border)" strokeWidth="1" />
            <text x="380" y="30" fill="var(--muted-foreground)" fontSize="7" fontFamily="var(--font-mono)" letterSpacing="0.08em">STATUS</text>
            <line x1="370" y1="38" x2="490" y2="38" stroke="var(--border)" strokeWidth="0.5" />

            {/* Status badges */}
            {[
                { label: "IN TRANSIT", color: "var(--primary)", count: "12" },
                { label: "DELIVERED", color: "var(--muted-foreground)", count: "47" },
                { label: "PENDING", color: "var(--muted-foreground)", count: "8" },
                { label: "DELAYED", color: "var(--muted-foreground)", count: "3" },
            ].map((s, i) => (
                <g key={s.label}>
                    <rect x="378" y={50 + i * 42} width="104" height="30" rx="2" fill="var(--card)" stroke="var(--border)" strokeWidth="0.5" />
                    <text x="386" y={62 + i * 42} fill={s.color} fontSize="6" fontFamily="var(--font-mono)" letterSpacing="0.08em">{s.label}</text>
                    <text x="468" y={62 + i * 42} textAnchor="end" fill={s.color} fontSize="12" fontFamily="var(--font-mono)">{s.count}</text>
                </g>
            ))}

            <text x="10" y="296" fill="var(--muted-foreground)" fontSize="7" fontFamily="var(--font-mono)" letterSpacing="0.08em">LOGISTICS SAAS PLATFORM</text>
        </svg>
    );
}
