export default function DevOpsPipeline() {
    const stages = [
        { label: "Code\nCommit", status: "ok" },
        { label: "Auto\nTests", status: "ok" },
        { label: "Build &\nBundle", status: "ok" },
        { label: "Security\nScan", status: "ok" },
        { label: "Staging\nDeploy", status: "ok" },
        { label: "Prod\nDeploy", status: "ok" },
        { label: "Monitor", status: "ok" },
    ];
    return (
        <svg role="img" aria-label="CI/CD DevOps pipeline diagram" viewBox="0 0 500 280" width="100%" xmlns="http://www.w3.org/2000/svg">
            <title>DevOps CI/CD Pipeline</title>
            <desc>Seven-stage CI/CD pipeline from code commit through automated tests, build, security scan, staging, production deploy, to monitoring</desc>
            <rect width="500" height="280" fill="var(--card)" rx="4" />
            <text x="10" y="22" fill="var(--muted-foreground)" fontSize="7" fontFamily="var(--font-mono)" letterSpacing="0.08em">CI/CD PIPELINE — DEVOPS DELIVERY STAGES</text>
            <line x1="10" y1="29" x2="490" y2="29" stroke="var(--border)" strokeWidth="0.5" />
            {stages.map((stage, i) => {
                const x = 10 + i * 70;
                const lines = stage.label.split("\n");
                const isLast = i === stages.length - 1;
                return (
                    <g key={i}>
                        <rect x={x} y="38" width="58" height="52" rx="2"
                            fill={i >= 5 ? "color-mix(in oklab, var(--primary) 10%, var(--background))" : "var(--background)"}
                            stroke={i >= 5 ? "var(--primary)" : "var(--border)"}
                            strokeWidth={i >= 5 ? 1.5 : 1} />
                        <circle cx={x + 50} cy="44" r="4" fill="var(--primary)" opacity="0.85" />
                        {lines.map((line, li) => (
                            <text key={li} x={x + 29} y={58 + li * 13} textAnchor="middle" fill={i >= 5 ? "var(--primary)" : "var(--foreground)"} fontSize="6.5" fontFamily="var(--font-mono)">{line}</text>
                        ))}
                        {!isLast && (
                            <>
                                <line x1={x + 58} y1="64" x2={x + 68} y2="64" stroke="var(--border)" strokeWidth="1" />
                                <polygon points={`${x + 68},60 ${x + 72},64 ${x + 68},68`} fill="var(--border)" />
                            </>
                        )}
                    </g>
                );
            })}
            {/* Rollback arc */}
            <path d="M 430 90 Q 430 118 220 118 Q 10 118 10 90" fill="none" stroke="var(--primary)" strokeWidth="1" strokeDasharray="5 3" opacity="0.5" />
            <text x="200" y="136" textAnchor="middle" fill="var(--primary)" fontSize="6.5" fontFamily="var(--font-mono)" opacity="0.7">rollback path</text>
            <polygon points="12,86 10,94 18,92" fill="var(--primary)" opacity="0.5" />
            {/* Environments */}
            <line x1="10" y1="150" x2="490" y2="150" stroke="var(--border)" strokeWidth="0.5" />
            <text x="10" y="166" fill="var(--muted-foreground)" fontSize="7" fontFamily="var(--font-mono)" letterSpacing="0.08em">ENVIRONMENTS</text>
            {["Development", "Staging", "Production"].map((env, i) => (
                <g key={env}>
                    <rect x={10 + i * 165} y="174" width="150" height="50" rx="2"
                        fill="var(--background)"
                        stroke={i === 2 ? "var(--primary)" : "var(--border)"}
                        strokeWidth={i === 2 ? 1.5 : 1} />
                    <text x={85 + i * 165} y="194" textAnchor="middle" fill={i === 2 ? "var(--primary)" : "var(--foreground)"} fontSize="7.5" fontFamily="var(--font-mono)">{env}</text>
                    <text x={85 + i * 165} y="212" textAnchor="middle" fill="var(--muted-foreground)" fontSize="6" fontFamily="var(--font-mono)">{["local · Docker", "auto-deploy on merge", "tagged release only"][i]}</text>
                </g>
            ))}
            <text x="10" y="274" fill="var(--muted-foreground)" fontSize="7" fontFamily="var(--font-mono)" letterSpacing="0.08em">DEVOPS — CI/CD PIPELINE ARCHITECTURE</text>
        </svg>
    );
}
