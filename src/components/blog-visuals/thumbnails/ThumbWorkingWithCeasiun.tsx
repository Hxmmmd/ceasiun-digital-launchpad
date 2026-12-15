export function ThumbWorkingWithCeasiun() {
  const steps = ["Discovery", "Planning", "Build", "Review", "Delivery"];
  return (
    <svg viewBox="0 0 600 338" xmlns="http://www.w3.org/2000/svg" style={{ width: "100%", height: "auto", display: "block" }}>
      <rect width="600" height="338" fill="var(--card, #0f1724)" />
      {Array.from({ length: 12 }).map((_, i) => (
        <line key={`v${i}`} x1={50 * i} y1="0" x2={50 * i} y2="338" stroke="var(--border, #1e2d3d)" strokeWidth="0.5" />
      ))}
      <line x1="80" y1="140" x2="520" y2="140" stroke="var(--border, #1e2d3d)" strokeWidth="2" />
      {steps.map((step, i) => {
        const x = 80 + i * 110;
        const isActive = i === 2;
        return (
          <g key={step}>
            {i > 0 && <line x1={x - 110 + 20} y1="140" x2={x - 20} y2="140" stroke={i <= 2 ? "#00e5bf" : "var(--border, #1e2d3d)"} strokeWidth="2" />}
            <circle cx={x} cy="140" r="20" fill={isActive ? "#00e5bf" : "var(--background, #0a0e14)"} stroke={i <= 2 ? "#00e5bf" : "var(--border, #1e2d3d)"} strokeWidth={isActive ? 0 : 1.5} />
            <text x={x} y="145" textAnchor="middle" fontFamily="monospace" fontSize="9" fill={isActive ? "#0a0e14" : i < 2 ? "#00e5bf" : "var(--muted-foreground, #8899aa)"}>{i + 1}</text>
            <text x={x} y="180" textAnchor="middle" fontFamily="monospace" fontSize="9" fill={i <= 2 ? "var(--foreground, #e8f0fe)" : "var(--muted-foreground, #8899aa)"}>{step}</text>
          </g>
        );
      })}
      <rect x="180" y="55" width="240" height="34" rx="4" fill="var(--background, #0a0e14)" stroke="var(--border, #1e2d3d)" strokeWidth="1" />
      <text x="300" y="69" textAnchor="middle" fontFamily="monospace" fontSize="8.5" fill="var(--muted-foreground, #8899aa)">30% to begin · Milestone payments</text>
      <text x="300" y="83" textAnchor="middle" fontFamily="monospace" fontSize="8.5" fill="var(--muted-foreground, #8899aa)">Client Dashboard · Dedicated support</text>
      <rect x="140" y="220" width="320" height="1" fill="#00e5bf" opacity="0.5" />
      <text x="300" y="246" textAnchor="middle" fontFamily="monospace" fontSize="11" fill="var(--muted-foreground, #8899aa)" letterSpacing="0.08em">CLIENT GUIDE</text>
      <text x="300" y="270" textAnchor="middle" fontFamily="monospace" fontSize="13" fontWeight="bold" fill="var(--foreground, #e8f0fe)">Working With Ceasiun</text>
      <text x="300" y="292" textAnchor="middle" fontFamily="monospace" fontSize="10" fill="var(--muted-foreground, #8899aa)">Process · Payments · What to Expect</text>
    </svg>
  );
}
export default ThumbWorkingWithCeasiun;
