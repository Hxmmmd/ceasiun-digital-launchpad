export default function SecurityLayers() {
    const rings = [
        { r: 118, label: "Internet / Threat Landscape" },
        { r: 92, label: "Web Application Firewall" },
        { r: 68, label: "SSL / HTTPS Encryption" },
        { r: 46, label: "Application Security" },
        { r: 26, label: "Data", accent: true },
    ];
    return (
        <svg role="img" aria-label="Website security layers concentric rings" viewBox="0 0 500 280" width="100%" xmlns="http://www.w3.org/2000/svg">
            <title>Website Security Layers</title>
            <desc>Concentric security rings from outer internet threat landscape through firewall, SSL, application security, to protected core data</desc>
            <rect width="500" height="280" fill="var(--card)" rx="4" />
            <text x="10" y="22" fill="var(--muted-foreground)" fontSize="7" fontFamily="var(--font-mono)" letterSpacing="0.08em">WEBSITE SECURITY — DEFENCE IN DEPTH</text>
            <line x1="10" y1="29" x2="490" y2="29" stroke="var(--border)" strokeWidth="0.5" />
            {rings.map((ring, i) => (
                <circle key={ring.label} cx="175" cy="155" r={ring.r}
                    fill="none"
                    stroke={ring.accent ? "var(--primary)" : "var(--border)"}
                    strokeWidth={ring.accent ? 2 : 1}
                    opacity={ring.accent ? 1 : 0.5 + i * 0.1} />
            ))}
            <circle cx="175" cy="155" r="26" fill="color-mix(in oklab, var(--primary) 20%, var(--background))" />
            <text x="175" y="152" textAnchor="middle" fill="var(--primary)" fontSize="6.5" fontFamily="var(--font-mono)">CORE</text>
            <text x="175" y="162" textAnchor="middle" fill="var(--primary)" fontSize="6.5" fontFamily="var(--font-mono)">DATA</text>
            {rings.slice(0, -1).map((ring, i) => (
                <g key={ring.label + "-label"}>
                    <line x1={175 + ring.r - 5} y1={155 - 8 + i * 4} x2="310" y2={80 + i * 32} stroke="var(--border)" strokeWidth="0.5" opacity="0.5" />
                    <text x="315" y={84 + i * 32} fill="var(--muted-foreground)" fontSize="6.5" fontFamily="var(--font-mono)">{ring.label}</text>
                </g>
            ))}
            {/* Controls panel */}
            <rect x="330" y="40" width="160" height="210" rx="2" fill="var(--background)" stroke="var(--border)" strokeWidth="1" />
            <text x="340" y="57" fill="var(--muted-foreground)" fontSize="7" fontFamily="var(--font-mono)" letterSpacing="0.06em">SECURITY CONTROLS</text>
            <line x1="330" y1="64" x2="490" y2="64" stroke="var(--border)" strokeWidth="0.5" />
            {["Keep software updated", "Enforce HTTPS sitewide", "Deploy WAF protection", "Use strong passwords", "Enable 2FA everywhere", "Back up daily off-site", "Monitor for intrusion"].map((item, i) => (
                <g key={item}>
                    <circle cx="343" cy={80 + i * 24} r="3" fill="var(--primary)" opacity="0.8" />
                    <text x="352" y={84 + i * 24} fill="var(--foreground)" fontSize="6.5" fontFamily="var(--font-mono)">{item}</text>
                </g>
            ))}
            <text x="10" y="274" fill="var(--muted-foreground)" fontSize="7" fontFamily="var(--font-mono)" letterSpacing="0.08em">WEBSITE SECURITY ARCHITECTURE</text>
        </svg>
    );
}
