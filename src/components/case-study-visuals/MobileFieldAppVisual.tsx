export default function MobileFieldAppVisual() {
    return (
        <svg
            role="img"
            aria-label="Offline-capable mobile field app sync diagram"
            viewBox="0 0 500 300"
            width="100%"
            xmlns="http://www.w3.org/2000/svg"
        >
            <title>Offline Mobile Field App</title>
            <desc>Mobile device with offline interface and bidirectional sync arrows to cloud server</desc>

            <rect width="500" height="300" fill="var(--card)" rx="4" />

            {/* Phone outline */}
            <rect x="40" y="30" width="120" height="220" rx="10" fill="var(--background)" stroke="var(--primary)" strokeWidth="2" />
            {/* Screen */}
            <rect x="50" y="52" width="100" height="180" rx="4" fill="var(--card)" stroke="var(--border)" strokeWidth="0.75" />
            {/* Home button */}
            <circle cx="100" cy="236" r="5" fill="none" stroke="var(--border)" strokeWidth="1" />

            {/* Screen content */}
            <text x="100" y="70" textAnchor="middle" fill="var(--muted-foreground)" fontSize="6" fontFamily="var(--font-mono)" letterSpacing="0.06em">WORK ORDER</text>
            <line x1="55" y1="77" x2="145" y2="77" stroke="var(--border)" strokeWidth="0.5" />

            {/* Offline badge */}
            <rect x="60" y="82" width="80" height="14" rx="2" fill="color-mix(in oklab, var(--primary) 15%, var(--background))" />
            <text x="100" y="92" textAnchor="middle" fill="var(--primary)" fontSize="6" fontFamily="var(--font-mono)">● OFFLINE MODE</text>

            {/* Form fields */}
            {["Job ID", "Location", "Status", "Notes"].map((field, i) => (
                <g key={field}>
                    <text x="58" y={115 + i * 28} fill="var(--muted-foreground)" fontSize="5.5" fontFamily="var(--font-mono)">{field}</text>
                    <rect x="58" y={120 + i * 28} width="84" height="14" rx="1" fill="var(--background)" stroke="var(--border)" strokeWidth="0.5" />
                </g>
            ))}

            {/* Sync arrows */}
            {/* Upload arrow */}
            <path d="M 165 110 Q 220 90 270 100" fill="none" stroke="var(--primary)" strokeWidth="1.5" />
            <polygon points="268,96 274,102 266,106" fill="var(--primary)" />
            <text x="215" y="90" fill="var(--primary)" fontSize="6.5" fontFamily="var(--font-mono)">sync upload</text>

            {/* Download arrow */}
            <path d="M 270 160 Q 220 170 165 165" fill="none" stroke="var(--border)" strokeWidth="1.5" strokeDasharray="3 2" />
            <polygon points="168,161 162,166 170,169" fill="var(--border)" />
            <text x="205" y="183" fill="var(--muted-foreground)" fontSize="6.5" fontFamily="var(--font-mono)">data refresh</text>

            {/* Cloud icon */}
            <ellipse cx="310" cy="120" rx="40" ry="25" fill="var(--background)" stroke="var(--border)" strokeWidth="1.5" />
            <ellipse cx="295" cy="128" rx="22" ry="15" fill="var(--background)" stroke="var(--border)" strokeWidth="1" />
            <ellipse cx="325" cy="128" rx="22" ry="15" fill="var(--background)" stroke="var(--border)" strokeWidth="1" />
            <rect x="273" y="128" width="74" height="14" rx="0" fill="var(--background)" stroke="none" />
            <line x1="273" y1="142" x2="347" y2="142" stroke="var(--border)" strokeWidth="1" />
            <text x="310" y="122" textAnchor="middle" fill="var(--muted-foreground)" fontSize="6" fontFamily="var(--font-mono)">SERVER</text>

            {/* Queue panel */}
            <rect x="370" y="30" width="120" height="240" rx="2" fill="var(--background)" stroke="var(--border)" strokeWidth="1" />
            <text x="380" y="48" fill="var(--muted-foreground)" fontSize="6.5" fontFamily="var(--font-mono)" letterSpacing="0.08em">SYNC QUEUE</text>
            <line x1="370" y1="55" x2="490" y2="55" stroke="var(--border)" strokeWidth="0.5" />

            {[
                { label: "Form #1047", state: "synced" },
                { label: "Photo 2.3mb", state: "synced" },
                { label: "Status update", state: "synced" },
                { label: "Form #1048", state: "pending" },
                { label: "Photo 1.8mb", state: "pending" },
            ].map((item, i) => (
                <g key={item.label}>
                    <rect x="378" y={62 + i * 36} width="104" height="26" rx="1" fill="var(--card)" stroke="var(--border)" strokeWidth="0.5" />
                    <text x="386" y={74 + i * 36} fill="var(--foreground)" fontSize="6.5" fontFamily="var(--font-mono)">{item.label}</text>
                    <circle cx="472" cy={76 + i * 36} r="4" fill={item.state === "synced" ? "var(--primary)" : "var(--muted-foreground)"} opacity="0.7" />
                </g>
            ))}

            <text x="10" y="291" fill="var(--muted-foreground)" fontSize="7" fontFamily="var(--font-mono)" letterSpacing="0.08em">OFFLINE-FIRST MOBILE ARCHITECTURE</text>
        </svg>
    );
}
