export default function ThumbManufacturing() {
  const stages = [
    { label: ["Raw", "Material"], icon: "▣" },
    { label: ["Production", "Planning"], icon: "⊞" },
    { label: ["Work", "Orders"], icon: "◉" },
    { label: ["Quality", "Check"], icon: "✓" },
    { label: ["Finished", "Goods"], icon: "▤" },
  ];
  return (
    <svg role="img" aria-label="Manufacturing management software" viewBox="0 0 600 338" width="100%" xmlns="http://www.w3.org/2000/svg">
      <title>Manufacturing Management Software</title>
      <rect width="600" height="338" fill="var(--card)" rx="4" />
      <text x="16" y="26" fill="var(--muted-foreground)" fontSize="8" fontFamily="var(--font-mono)" letterSpacing="0.08em">CUSTOM SOFTWARE — MANUFACTURING</text>
      <line x1="16" y1="34" x2="584" y2="34" stroke="var(--border)" strokeWidth="0.5" />
      <text x="300" y="82" textAnchor="middle" fill="var(--foreground)" fontSize="20" fontFamily="var(--font-mono)" letterSpacing="0.04em">PRODUCTION MANAGEMENT</text>
      <text x="300" y="100" textAnchor="middle" fill="var(--muted-foreground)" fontSize="10" fontFamily="var(--font-mono)">From raw material intake to finished goods dispatch</text>
      {stages.map((s, i) => {
        const x = 36 + i * 108;
        const isLast = i === stages.length - 1;
        return (
          <g key={i}>
            <rect x={x} y="120" width="88" height="80" rx="4"
              fill={i === 2 ? "color-mix(in oklab, var(--primary) 12%, var(--background))" : "var(--background)"}
              stroke={i === 2 ? "var(--primary)" : "var(--border)"} strokeWidth={i === 2 ? 1.5 : 1} />
            <text x={x + 44} y="150" textAnchor="middle" fill={i === 2 ? "var(--primary)" : "var(--muted-foreground)"} fontSize="16" fontFamily="monospace">{s.icon}</text>
            {s.label.map((line, li) => (
              <text key={li} x={x + 44} y={170 + li * 12} textAnchor="middle" fill={i === 2 ? "var(--primary)" : "var(--foreground)"} fontSize="8" fontFamily="var(--font-mono)">{line}</text>
            ))}
            {!isLast && (
              <polygon points={`${x+92},157 ${x+100},162 ${x+92},167`} fill="var(--border)" />
            )}
          </g>
        );
      })}
      <rect x="40" y="235" width="520" height="40" rx="4" fill="var(--background)" stroke="var(--border)" strokeWidth="1" />
      <text x="300" y="252" textAnchor="middle" fill="var(--muted-foreground)" fontSize="8" fontFamily="var(--font-mono)">MANAGEMENT DASHBOARD</text>
      <text x="300" y="267" textAnchor="middle" fill="var(--foreground)" fontSize="10" fontFamily="var(--font-mono)">Output · Efficiency · Inventory · Workforce · Reporting</text>
      <text x="16" y="330" fill="var(--muted-foreground)" fontSize="8" fontFamily="var(--font-mono)" letterSpacing="0.08em">MANUFACTURING MANAGEMENT — CEASIUN</text>
    </svg>
  );
}
