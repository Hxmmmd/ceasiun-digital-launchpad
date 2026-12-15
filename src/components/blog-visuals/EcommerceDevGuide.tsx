export default function EcommerceDevGuide() {
    const orders = [
        { id: "#4821", status: "Delivered", amount: "Rs. 12,400", c: "#22c55e" },
        { id: "#4820", status: "Shipped",   amount: "Rs. 8,900",  c: "#0ef" },
        { id: "#4819", status: "Processing",amount: "Rs. 31,200", c: "#f59e0b" },
        { id: "#4818", status: "Delivered", amount: "Rs. 5,600",  c: "#22c55e" },
        { id: "#4817", status: "Delivered", amount: "Rs. 18,750", c: "#22c55e" },
        { id: "#4816", status: "Shipped",   amount: "Rs. 9,300",  c: "#0ef" },
        { id: "#4815", status: "Processing",amount: "Rs. 7,800",  c: "#f59e0b" },
        { id: "#4814", status: "Delivered", amount: "Rs. 22,100", c: "#22c55e" },
        { id: "#4813", status: "Cancelled", amount: "Rs. 4,200",  c: "#ef4444" },
        { id: "#4812", status: "Delivered", amount: "Rs. 15,600", c: "#22c55e" },
        { id: "#4811", status: "Shipped",   amount: "Rs. 11,400", c: "#0ef" },
        { id: "#4810", status: "Processing",amount: "Rs. 28,900", c: "#f59e0b" },
    ];

    // 68% conversion — circumference of r=58
    const r = 58;
    const circ = +(2 * Math.PI * r).toFixed(2); // 364.42
    const filled = +(circ * 0.68).toFixed(2);   // 247.80
    const empty = +(circ - filled).toFixed(2);   // 116.62

    const funnel = [
        { label: "VISITORS",     n: "12,840", w: 600 },
        { label: "PRODUCT PAGE", n: "6,420",  w: 430 },
        { label: "ADD TO CART",  n: "2,890",  w: 290 },
        { label: "CHECKOUT",     n: "1,284",  w: 160 },
    ];

    return (
        <svg
            role="img"
            aria-label="E-commerce order management and purchase funnel metrics"
            viewBox="0 0 700 400"
            width="100%"
            xmlns="http://www.w3.org/2000/svg"
        >
            <title>E-commerce Website Development: Orders & Conversion</title>
            <desc>12 recent orders with statuses alongside an animated 68% checkout conversion rate ring and a purchase funnel showing visitor-to-checkout drop-off</desc>

            {/* Background */}
            <rect width="700" height="400" fill="#0d0f12" rx="4" />

            {/* Header */}
            <text x="12" y="22" fill="#555e6e" fontSize="7" fontFamily="system-ui" letterSpacing="0.08em">
                E-COMMERCE PLATFORM — ORDER MANAGEMENT &amp; CONVERSION METRICS
            </text>
            <line x1="12" y1="29" x2="688" y2="29" stroke="#1e2530" strokeWidth="0.5" />

            {/* ── Left: 12 orders in 2 columns ── */}
            <text x="12" y="46" fill="#8b96a5" fontSize="7" fontFamily="system-ui" letterSpacing="0.06em">RECENT ORDERS</text>

            {orders.map((o, i) => {
                const col = i < 6 ? 0 : 1;
                const row = i % 6;
                const x = 12 + col * 168;
                const y = 52 + row * 24;
                return (
                    <g key={o.id}>
                        <rect x={x} y={y} width="162" height="18" rx="2" fill="#111519" stroke="#1e2530" strokeWidth="0.5" />
                        <text x={x + 6} y={y + 12} fill="#c8d2de" fontSize="7" fontFamily="system-ui">{o.id}</text>
                        {/* status pill */}
                        <rect x={x + 52} y={y + 3} width="58" height="12" rx="2" fill={o.c + "22"} />
                        <text x={x + 81} y={y + 11.5} textAnchor="middle" fill={o.c} fontSize="6" fontFamily="system-ui">{o.status}</text>
                        <text x={x + 156} y={y + 12} textAnchor="end" fill="#6b7a8d" fontSize="6.5" fontFamily="system-ui">{o.amount}</text>
                    </g>
                );
            })}

            {/* ── Right: animated conversion ring ── */}
            <text x="356" y="46" fill="#8b96a5" fontSize="7" fontFamily="system-ui" letterSpacing="0.06em">CHECKOUT CONVERSION</text>

            {/* track */}
            <circle cx="514" cy="118" r={r} fill="none" stroke="#1e2530" strokeWidth="10" />
            {/* animated fill — rotated -90deg around its own center via SVG transform */}
            <circle
                cx="514" cy="118" r={r}
                fill="none" stroke="#0ef" strokeWidth="10"
                strokeLinecap="round"
                strokeDasharray={`${filled} ${empty}`}
                transform="rotate(-90 514 118)"
            >
                <animate
                    attributeName="stroke-dasharray"
                    from={`0 ${circ}`}
                    to={`${filled} ${empty}`}
                    dur="1.8s"
                    fill="freeze"
                />
            </circle>
            {/* pulse ring */}
            <circle cx="514" cy="118" r={r + 14} fill="none" stroke="#0ef" strokeWidth="0.5" opacity="0.25">
                <animate attributeName="r" values={`${r + 10};${r + 18};${r + 10}`} dur="2.4s" repeatCount="indefinite" />
                <animate attributeName="opacity" values="0.25;0.05;0.25" dur="2.4s" repeatCount="indefinite" />
            </circle>

            <text x="514" y="113" textAnchor="middle" fill="#0ef" fontSize="24" fontFamily="system-ui" fontWeight="700">68%</text>
            <text x="514" y="130" textAnchor="middle" fill="#555e6e" fontSize="7" fontFamily="system-ui" letterSpacing="0.04em">conversion rate</text>

            {/* mini stats under ring */}
            {[
                { label: "TOTAL ORDERS", val: "1,284" },
                { label: "REVENUE",      val: "Rs. 4.2M" },
                { label: "AVG ORDER",    val: "Rs. 3,270" },
            ].map((s, i) => {
                const sx = 356 + i * 112;
                return (
                    <g key={s.label}>
                        <rect x={sx} y="195" width="106" height="44" rx="2" fill="#111519" stroke="#1e2530" strokeWidth="0.5" />
                        <text x={sx + 53} y="210" textAnchor="middle" fill="#555e6e" fontSize="6" fontFamily="system-ui" letterSpacing="0.06em">{s.label}</text>
                        <text x={sx + 53} y="228" textAnchor="middle" fill="#c8d2de" fontSize="11" fontFamily="system-ui" fontWeight="600">{s.val}</text>
                    </g>
                );
            })}

            {/* ── Bottom: purchase funnel — hardcoded dark, no CSS vars ── */}
            <rect x="12" y="254" width="676" height="134" rx="3" fill="#090b0e" stroke="#1a2232" strokeWidth="1" />
            <text x="24" y="272" fill="#8b96a5" fontSize="7" fontFamily="system-ui" letterSpacing="0.08em">PURCHASE FUNNEL</text>

            {funnel.map((f, i) => {
                const fy = 280 + i * 24;
                const accent = i === funnel.length - 1;
                return (
                    <g key={f.label}>
                        {/* track */}
                        <rect x="24" y={fy} width="610" height="14" rx="2" fill="#141820" />
                        {/* fill */}
                        <rect x="24" y={fy} width={f.w} height="14" rx="2"
                            fill={accent ? "rgba(0,238,255,0.18)" : "rgba(255,255,255,0.05)"} />
                        <text x="30" y={fy + 10} fill={accent ? "#0ef" : "#c8d2de"} fontSize="6.5" fontFamily="system-ui">{f.label}</text>
                        <text x="628" y={fy + 10} textAnchor="end" fill={accent ? "#0ef" : "#8b96a5"} fontSize="6.5" fontFamily="system-ui">{f.n}</text>
                    </g>
                );
            })}

            {/* Footer */}
            <text x="12" y="395" fill="#555e6e" fontSize="7" fontFamily="system-ui" letterSpacing="0.06em">E-COMMERCE WEBSITE DEVELOPMENT — CEASIUN</text>
        </svg>
    );
}
