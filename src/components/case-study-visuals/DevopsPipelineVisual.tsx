export default function DevopsPipelineVisual() {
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
        <svg
            role="img"
            aria-label="CI/CD DevOps pipeline diagram"
            viewBox="0 0 500 280"
            width="100%"
            xmlns="http://www.w3.org/2000/svg"
        >
            <title>DevOps Deployment Infrastructure</title>
            <desc>CI/CD pipeline stages from code commit through automated tests, build, security scan, staging, production deploy, to monitoring</desc>

            <rect width="500" height="280" fill="var(--card)" rx="4" />

            {/* Pipeline label */}
            <text x="10" y="25" fill="var(--muted-foreground)" fontSize="7" fontFamily="var(--font-mono)" letterSpacing="0.08em">CI/CD PIPELINE</text>
            <line x1="10" y1="32" x2="490" y2="32" stroke="var(--border)" strokeWidth="0.5" />

            {/* Stage boxes */}
            {stages.map((stage, i) => {
                const x = 10 + i * 70;
                const lines = stage.label.split("\n");
                const isLast = i === stages.length - 1;

                return (
                    <g key={stage.label}>
                        {/* Box */}
                        <rect
                            x={x}
                            y="50"
                            width="58"
                            height="52"
                            rx="2"
                            fill={i >= 5 ? "color-mix(in oklab, var(--primary) 10%, var(--background))" : "var(--background)"}
                            stroke={i >= 5 ? "var(--primary)" : "var(--border)"}
                            strokeWidth={i >= 5 ? 1.5 : 1}
                        />
                        {/* Status dot */}
                        <circle
                            cx={x + 50}
                            cy="56"
                            r="4"
                            fill="var(--primary)"
                            opacity="0.85"
                        />
                        {/* Label lines */}
                        {lines.map((line, li) => (
                            <text
                                key={li}
                                x={x + 29}
                                y={72 + li * 13}
                                textAnchor="middle"
                                fill={i >= 5 ? "var(--primary)" : "var(--foreground)"}
                                fontSize="6.5"
                                fontFamily="var(--font-mono)"
                            >
                                {line}
                            </text>
                        ))}
                        {/* Connector arrow */}
                        {!isLast && (
                            <>
                                <line x1={x + 58} y1="76" x2={x + 68} y2="76" stroke="var(--border)" strokeWidth="1" />
                                <polygon points={`${x + 68},72 ${x + 72},76 ${x + 68},80`} fill="var(--border)" />
                            </>
                        )}
                    </g>
                );
            })}

            {/* Rollback arrow */}
            <path
                d="M 430 102 Q 430 130 220 130 Q 10 130 10 102"
                fill="none"
                stroke="var(--primary)"
                strokeWidth="1"
                strokeDasharray="5 3"
                opacity="0.5"
            />
            <text x="200" y="148" textAnchor="middle" fill="var(--primary)" fontSize="6.5" fontFamily="var(--font-mono)" opacity="0.7">rollback path</text>
            <polygon points="12,98 10,106 18,104" fill="var(--primary)" opacity="0.5" />

            {/* Environments section */}
            <line x1="10" y1="165" x2="490" y2="165" stroke="var(--border)" strokeWidth="0.5" />
            <text x="10" y="181" fill="var(--muted-foreground)" fontSize="7" fontFamily="var(--font-mono)" letterSpacing="0.08em">ENVIRONMENTS</text>

            {["Development", "Staging", "Production"].map((env, i) => (
                <g key={env}>
                    <rect x={10 + i * 165} y="190" width="150" height="50" rx="2" fill="var(--background)" stroke={i === 2 ? "var(--primary)" : "var(--border)"} strokeWidth={i === 2 ? 1.5 : 1} />
                    <text x={85 + i * 165} y="210" textAnchor="middle" fill={i === 2 ? "var(--primary)" : "var(--foreground)"} fontSize="7.5" fontFamily="var(--font-mono)">{env}</text>
                    <text x={85 + i * 165} y="228" textAnchor="middle" fill="var(--muted-foreground)" fontSize="6" fontFamily="var(--font-mono)">{["local · Docker", "auto-deploy on merge", "tagged release only"][i]}</text>
                </g>
            ))}

            <text x="10" y="274" fill="var(--muted-foreground)" fontSize="7" fontFamily="var(--font-mono)" letterSpacing="0.08em">DEVOPS INFRASTRUCTURE</text>
        </svg>
    );
}
