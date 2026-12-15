export default function ThumbCRM() {
  const stages = ["Lead", "Qualify", "Proposal", "Negotiation", "Won"];
  return (
    <svg role="img" aria-label="CRM software pipeline" viewBox="0 0 600 338" width="100%" xmlns="http://www.w3.org/2000/svg">
      <title>CRM Software</title>
      <rect width="600" height="338" fill="var(--card)" rx="4" />
      <text x="16" y="26" fill="var(--muted-foreground)" fontSize="8" fontFamily="var(--font-mono)" letterSpacing="0.08em">CUSTOM SOFTWARE — CRM</text>
      <line x1="16" y1="34" x2="584" y2="34" stroke="var(--border)" strokeWidth="0.5" />
      <text x="300" y="82" textAnchor="middle" fill="var(--foreground)" fontSize="24" fontFamily="var(--font-mono)" letterSpacing="0.04em">CRM SOFTWARE</text>
      <text x="300" y="100" textAnchor="middle" fill="var(--muted-foreground)" fontSize="10" fontFamily="var(--font-mono)">Customer Relationship Management — Sales Pipeline</text>
      {stages.map((s, i) => {
        const x = 36 + i * 108;
        const isLast = i === stages.length - 1;
        const isActive = i === 4;
        return (
          <g key={s}>
            <rect x={x} y="130" width="88" height="80" rx="4"
              fill={isActive ? "color-mix(in oklab, var(--primary) 12%, var(--background))" : "var(--background)"}
              stroke={isActive ? "var(--primary)" : "var(--border)"} strokeWidth={isActive ? 1.5 : 1} />
            <circle cx={x + 44} cy="155" r="12" fill={isActive ? "var(--primary)" : "var(--border)"} opacity="0.3" />
            <text x={x + 44} y="159" textAnchor="middle" fill={isActive ? "var(--primary)" : "var(--foreground)"} fontSize="8" fontFamily="var(--font-mono)">{i + 1}</text>
            <text x={x + 44} y="186" textAnchor="middle" fill={isActive ? "var(--primary)" : "var(--foreground)"} fontSize="9" fontFamily="var(--font-mono)">{s}</text>
            {!isLast && (
              <polygon points={`${x+92},165 ${x+100},170 ${x+92},175`} fill="var(--border)" />
            )}
          </g>
        );
      })}
      <text x="16" y="330" fill="var(--muted-foreground)" fontSize="8" fontFamily="var(--font-mono)" letterSpacing="0.08em">CRM — CUSTOMER RELATIONSHIP MANAGEMENT</text>
    </svg>
  );
}
