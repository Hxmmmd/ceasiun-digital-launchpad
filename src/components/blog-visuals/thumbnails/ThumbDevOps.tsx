export default function ThumbDevOps() {
    const stages = ["CODE", "TEST", "BUILD", "SCAN", "STAGE", "DEPLOY", "MONITOR"];
    return (
        <svg role="img" aria-label="DevOps CI/CD pipeline explained" viewBox="0 0 600 338" width="100%" xmlns="http://www.w3.org/2000/svg">
            <title>DevOps CI/CD Pipeline</title>
            <rect width="600" height="338" fill="var(--card)" rx="4" />
            <text x="16" y="26" fill="var(--muted-foreground)" fontSize="8" fontFamily="var(--font-mono)" letterSpacing="0.08em">MANAGED SERVICES — DEVOPS</text>
            <line x1="16" y1="34" x2="584" y2="34" stroke="var(--border)" strokeWidth="0.5" />
            <text x="300" y="78" textAnchor="middle" fill="var(--foreground)" fontSize="22" fontFamily="var(--font-mono)" letterSpacing="0.04em">CI/CD PIPELINE</text>
            <text x="300" y="98" textAnchor="middle" fill="var(--muted-foreground)" fontSize="10" fontFamily="var(--font-mono)">How DevOps teams ship software continuously</text>
            {stages.map((stage, i) => {
                const x = 20 + i * 82;
                const isLast = i === stages.length - 1;
                return (
                    <g key={stage}>
                        <rect x={x} y="118" width="68" height="68" rx="2"
                            fill={i >= 5 ? "color-mix(in oklab, var(--primary) 10%, var(--background))" : "var(--background)"}
                            stroke={i >= 5 ? "var(--primary)" : "var(--border)"}
                            strokeWidth={i >= 5 ? 1.5 : 1} />
                        <text x={x + 34} y="156" textAnchor="middle" fill={i >= 5 ? "var(--primary)" : "var(--foreground)"} fontSize="9" fontFamily="var(--font-mono)" letterSpacing="0.06em">{stage}</text>
                        {!isLast && (
                            <>
                                <line x1={x + 68} y1="152" x2={x + 80} y2="152" stroke="var(--border)" strokeWidth="1" />
                                <polygon points={`${x + 76},148 ${x + 82},152 ${x + 76},156`} fill="var(--border)" />
                            </>
                        )}
                    </g>
                );
            })}
            {/* rollback arc */}
            <path d="M 578 186 Q 578 230 300 230 Q 22 230 22 186" fill="none" stroke="var(--primary)" strokeWidth="1" strokeDasharray="5 3" opacity="0.5" />
            <text x="300" y="248" textAnchor="middle" fill="var(--primary)" fontSize="8" fontFamily="var(--font-mono)" opacity="0.7">rollback on failure</text>
            <line x1="16" y1="274" x2="584" y2="274" stroke="var(--border)" strokeWidth="0.5" />
            <text x="300" y="296" textAnchor="middle" fill="var(--muted-foreground)" fontSize="8.5" fontFamily="var(--font-mono)">every push is tested · staged · deployed automatically</text>
            <text x="16" y="330" fill="var(--muted-foreground)" fontSize="8" fontFamily="var(--font-mono)" letterSpacing="0.08em">DEVOPS — CI/CD PIPELINE</text>
        </svg>
    );
}
