export default function DigitalMarketingSystem() {
    const channels = [
        { label: "SEO", sub: "organic search" },
        { label: "GOOGLE ADS", sub: "paid intent" },
        { label: "META ADS", sub: "paid social" },
    ];
    const stages = [
        { label: "ATTENTION", sub: "reach" },
        { label: "INTEREST", sub: "engage" },
        { label: "ACTION", sub: "convert" },
        { label: "REVENUE", sub: "retain" },
    ];
    return (
        <svg role="img" aria-label="Digital marketing system diagram" viewBox="0 0 500 280" width="100%" xmlns="http://www.w3.org/2000/svg">
            <title>Digital Marketing Is a System</title>
            <desc>Three marketing channels — SEO, Google Ads, Meta Ads — feeding through a customer journey from attention to revenue</desc>
            <rect width="500" height="280" fill="var(--card)" rx="4" />
            <text x="10" y="22" fill="var(--muted-foreground)" fontSize="7" fontFamily="var(--font-mono)" letterSpacing="0.08em">CONNECTED DIGITAL MARKETING SYSTEM</text>
            <line x1="10" y1="29" x2="490" y2="29" stroke="var(--border)" strokeWidth="0.5" />
            {/* Channel boxes */}
            {channels.map((ch, i) => {
                const y = 42 + i * 54;
                return (
                    <g key={ch.label}>
                        <rect x="10" y={y} width="110" height="42" rx="2" fill="var(--background)" stroke="var(--border)" strokeWidth="1" />
                        <text x="65" y={y + 18} textAnchor="middle" fill="var(--foreground)" fontSize="7.5" fontFamily="var(--font-mono)" letterSpacing="0.06em">{ch.label}</text>
                        <text x="65" y={y + 32} textAnchor="middle" fill="var(--muted-foreground)" fontSize="6" fontFamily="var(--font-mono)">{ch.sub}</text>
                        <line x1="120" y1={y + 21} x2="155" y2="143" stroke="var(--border)" strokeWidth="0.75" strokeDasharray="4 2" />
                    </g>
                );
            })}
            {/* Tracking layer */}
            <rect x="155" y="118" width="100" height="50" rx="2" fill="color-mix(in oklab, var(--primary) 12%, var(--background))" stroke="var(--primary)" strokeWidth="1.5" />
            <text x="205" y="138" textAnchor="middle" fill="var(--primary)" fontSize="7.5" fontFamily="var(--font-mono)" letterSpacing="0.06em">TRACKING</text>
            <text x="205" y="151" textAnchor="middle" fill="var(--primary)" fontSize="7.5" fontFamily="var(--font-mono)" letterSpacing="0.06em">LAYER</text>
            <text x="205" y="163" textAnchor="middle" fill="var(--muted-foreground)" fontSize="6" fontFamily="var(--font-mono)">UTM · attribution</text>
            {/* Stages */}
            {stages.map((s, i) => {
                const x = 275 + i * 54;
                const isLast = i === stages.length - 1;
                return (
                    <g key={s.label}>
                        <rect x={x} y="118" width="46" height="50" rx="2"
                            fill={isLast ? "color-mix(in oklab, var(--primary) 12%, var(--background))" : "var(--background)"}
                            stroke={isLast ? "var(--primary)" : "var(--border)"}
                            strokeWidth={isLast ? 1.5 : 1} />
                        <text x={x + 23} y="140" textAnchor="middle" fill={isLast ? "var(--primary)" : "var(--foreground)"} fontSize="6.5" fontFamily="var(--font-mono)" letterSpacing="0.04em">{s.label}</text>
                        <text x={x + 23} y="154" textAnchor="middle" fill="var(--muted-foreground)" fontSize="6" fontFamily="var(--font-mono)">{s.sub}</text>
                        {!isLast && (
                            <>
                                <line x1={x + 46} y1="143" x2={x + 52} y2="143" stroke="var(--primary)" strokeWidth="1" />
                                <polygon points={`${x + 52},139 ${x + 56},143 ${x + 52},147`} fill="var(--primary)" />
                            </>
                        )}
                    </g>
                );
            })}
            {/* Arrow from tracking to stages */}
            <line x1="255" y1="143" x2="273" y2="143" stroke="var(--primary)" strokeWidth="1.5" />
            <polygon points="273,139 281,143 273,147" fill="var(--primary)" />
            {/* Measurement bar */}
            <line x1="10" y1="195" x2="490" y2="195" stroke="var(--border)" strokeWidth="0.5" />
            <text x="10" y="210" fill="var(--muted-foreground)" fontSize="7" fontFamily="var(--font-mono)" letterSpacing="0.06em">MEASUREMENT</text>
            {[
                { label: "Impressions", w: 400 },
                { label: "Clicks", w: 280 },
                { label: "Leads", w: 160 },
                { label: "Clients", w: 80 },
            ].map((b, i) => (
                <g key={b.label}>
                    <text x="90" y={224 + i * 12} fill="var(--muted-foreground)" fontSize="6" fontFamily="var(--font-mono)">{b.label}</text>
                    <rect x="140" y={217 + i * 12} width={b.w} height="8" rx="1" fill="var(--primary)" opacity={0.9 - i * 0.2} />
                </g>
            ))}
            <text x="10" y="274" fill="var(--muted-foreground)" fontSize="7" fontFamily="var(--font-mono)" letterSpacing="0.08em">DIGITAL MARKETING SYSTEM ARCHITECTURE</text>
        </svg>
    );
}
