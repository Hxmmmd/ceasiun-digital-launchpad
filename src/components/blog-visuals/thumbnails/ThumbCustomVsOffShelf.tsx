export default function ThumbCustomVsOffShelf() {
  const rows = [
    ["Lower upfront cost", "Built for your process"],
    ["Faster to deploy", "No feature compromises"],
    ["Vendor maintained", "You own the software"],
    ["Fixed feature set", "Competitive advantage"],
    ["Per-seat licensing", "No ongoing licence cost"],
  ];
  return (
    <svg role="img" aria-label="Custom software vs off-the-shelf comparison" viewBox="0 0 600 338" width="100%" xmlns="http://www.w3.org/2000/svg">
      <title>Custom Software vs Off-the-Shelf</title>
      <rect width="600" height="338" fill="var(--card)" rx="4" />
      <text x="16" y="26" fill="var(--muted-foreground)" fontSize="8" fontFamily="var(--font-mono)" letterSpacing="0.08em">CUSTOM SOFTWARE — DECISION GUIDE</text>
      <line x1="16" y1="34" x2="584" y2="34" stroke="var(--border)" strokeWidth="0.5" />
      <text x="300" y="78" textAnchor="middle" fill="var(--foreground)" fontSize="20" fontFamily="var(--font-mono)" letterSpacing="0.04em">CUSTOM vs OFF-THE-SHELF</text>
      <rect x="40" y="96" width="240" height="200" rx="4" fill="var(--background)" stroke="var(--border)" strokeWidth="1" />
      <rect x="320" y="96" width="240" height="200" rx="4" fill="color-mix(in oklab, var(--primary) 6%, var(--background))" stroke="var(--primary)" strokeWidth="1.5" />
      <text x="160" y="118" textAnchor="middle" fill="var(--muted-foreground)" fontSize="10" fontFamily="var(--font-mono)">OFF-THE-SHELF</text>
      <text x="440" y="118" textAnchor="middle" fill="var(--primary)" fontSize="10" fontFamily="var(--font-mono)">CUSTOM BUILT</text>
      {rows.map(([left, right], i) => (
        <g key={i}>
          <text x="160" y={142 + i * 30} textAnchor="middle" fill="var(--muted-foreground)" fontSize="8" fontFamily="var(--font-mono)">{left}</text>
          <text x="440" y={142 + i * 30} textAnchor="middle" fill="var(--foreground)" fontSize="8" fontFamily="var(--font-mono)">{right}</text>
          <line x1="40" y1={152 + i * 30} x2="280" y2={152 + i * 30} stroke="var(--border)" strokeWidth="0.5" opacity="0.5" />
          <line x1="320" y1={152 + i * 30} x2="560" y2={152 + i * 30} stroke="color-mix(in oklab, var(--primary) 20%, var(--border))" strokeWidth="0.5" opacity="0.5" />
        </g>
      ))}
      <text x="16" y="330" fill="var(--muted-foreground)" fontSize="8" fontFamily="var(--font-mono)" letterSpacing="0.08em">CUSTOM SOFTWARE DEVELOPMENT — CEASIUN</text>
    </svg>
  );
}
