export default function ClientPortalVisual() {
    const navItems = ["Overview", "Documents", "Invoices", "Messages"];
    const stats = [
        { label: "Active Projects", val: "3" },
        { label: "Pending Docs", val: "2" },
        { label: "Messages", val: "5" },
        { label: "Next Milestone", val: "7d" },
    ];

    return (
        <svg
            role="img"
            aria-label="Client portal dashboard wireframe"
            viewBox="0 0 500 300"
            width="100%"
            xmlns="http://www.w3.org/2000/svg"
        >
            <title>Client Portal Dashboard</title>
            <desc>Portal dashboard wireframe with header navigation, sidebar links, and content area with stat tiles</desc>

            <rect width="500" height="300" fill="var(--card)" rx="4" />

            {/* Top header bar */}
            <rect x="0" y="0" width="500" height="38" rx="4" fill="var(--background)" />
            <rect x="0" y="30" width="500" height="8" rx="0" fill="var(--background)" />
            <line x1="0" y1="38" x2="500" y2="38" stroke="var(--border)" strokeWidth="1" />
            <text x="16" y="24" fill="var(--primary)" fontSize="9" fontFamily="var(--font-mono)" letterSpacing="-0.03em">CLIENT PORTAL</text>

            {/* Nav tabs in header */}
            {navItems.map((item, i) => (
                <g key={item}>
                    <rect x={160 + i * 72} y="12" width="64" height="20" rx="2"
                        fill={i === 0 ? "color-mix(in oklab, var(--primary) 15%, var(--background))" : "none"}
                        stroke={i === 0 ? "var(--primary)" : "none"}
                        strokeWidth="0.75"
                    />
                    <text x={192 + i * 72} y="26" textAnchor="middle"
                        fill={i === 0 ? "var(--primary)" : "var(--muted-foreground)"}
                        fontSize="6.5" fontFamily="var(--font-mono)">{item}</text>
                </g>
            ))}

            {/* Sidebar */}
            <rect x="0" y="38" width="110" height="262" rx="0" fill="var(--background)" />
            <line x1="110" y1="38" x2="110" y2="300" stroke="var(--border)" strokeWidth="1" />

            <text x="12" y="60" fill="var(--muted-foreground)" fontSize="6" fontFamily="var(--font-mono)" letterSpacing="0.08em">COMPANY</text>
            <text x="12" y="78" fill="var(--foreground)" fontSize="7.5" fontFamily="var(--font-sans)">Acme Corp</text>
            <circle cx="96" cy="74" r="12" fill="var(--card)" stroke="var(--border)" strokeWidth="1" />
            <text x="96" y="78" textAnchor="middle" fill="var(--muted-foreground)" fontSize="8" fontFamily="var(--font-mono)">AC</text>

            <line x1="12" y1="92" x2="98" y2="92" stroke="var(--border)" strokeWidth="0.5" />

            {["Dashboard", "Projects", "Files", "Billing", "Support"].map((link, i) => (
                <g key={link}>
                    <rect x="8" y={100 + i * 28} width="94" height="22" rx="2"
                        fill={i === 0 ? "color-mix(in oklab, var(--primary) 10%, var(--background))" : "none"}
                    />
                    <text x="16" y={115 + i * 28}
                        fill={i === 0 ? "var(--primary)" : "var(--muted-foreground)"}
                        fontSize="7" fontFamily="var(--font-mono)">{link}</text>
                </g>
            ))}

            {/* Main content */}
            <text x="124" y="58" fill="var(--foreground)" fontSize="10" fontFamily="var(--font-display)" letterSpacing="-0.03em">Overview</text>
            <text x="124" y="72" fill="var(--muted-foreground)" fontSize="6.5" fontFamily="var(--font-mono)">Welcome back</text>

            {/* Stat tiles */}
            {stats.map((stat, i) => {
                const col = i % 2;
                const row = Math.floor(i / 2);
                const x = 124 + col * 180;
                const y = 82 + row * 65;
                return (
                    <g key={stat.label}>
                        <rect x={x} y={y} width="168" height="52" rx="2" fill="var(--card)" stroke="var(--border)" strokeWidth="0.75" />
                        <text x={x + 12} y={y + 20} fill="var(--muted-foreground)" fontSize="6.5" fontFamily="var(--font-mono)">{stat.label}</text>
                        <text x={x + 12} y={y + 40} fill="var(--primary)" fontSize="18" fontFamily="var(--font-display)" letterSpacing="-0.04em">{stat.val}</text>
                    </g>
                );
            })}

            {/* Activity feed */}
            <text x="124" y="224" fill="var(--muted-foreground)" fontSize="6.5" fontFamily="var(--font-mono)" letterSpacing="0.06em">RECENT ACTIVITY</text>
            <line x1="124" y1="230" x2="490" y2="230" stroke="var(--border)" strokeWidth="0.5" />

            {["Invoice #042 sent", "File uploaded: brief.pdf", "Milestone: Design approved"].map((activity, i) => (
                <g key={activity}>
                    <circle cx="132" cy={245 + i * 18} r="3" fill="var(--primary)" opacity="0.6" />
                    <text x="142" y={249 + i * 18} fill="var(--muted-foreground)" fontSize="6.5" fontFamily="var(--font-mono)">{activity}</text>
                </g>
            ))}
        </svg>
    );
}
