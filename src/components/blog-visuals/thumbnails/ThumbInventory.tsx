export default function ThumbInventory() {
  const items = [
    { label: "Raw Materials", qty: "2,400 units", level: 80 },
    { label: "In Production", qty: "360 units", level: 45 },
    { label: "Finished Goods", qty: "1,100 units", level: 65 },
    { label: "Low Stock Alert", qty: "80 units", level: 15 },
  ];
  return (
    <svg role="img" aria-label="Inventory management software" viewBox="0 0 600 338" width="100%" xmlns="http://www.w3.org/2000/svg">
      <title>Inventory Management Software</title>
      <rect width="600" height="338" fill="var(--card)" rx="4" />
      <text x="16" y="26" fill="var(--muted-foreground)" fontSize="8" fontFamily="var(--font-mono)" letterSpacing="0.08em">CUSTOM SOFTWARE — INVENTORY</text>
      <line x1="16" y1="34" x2="584" y2="34" stroke="var(--border)" strokeWidth="0.5" />
      <text x="300" y="80" textAnchor="middle" fill="var(--foreground)" fontSize="22" fontFamily="var(--font-mono)" letterSpacing="0.04em">INVENTORY MANAGEMENT</text>
      <text x="300" y="98" textAnchor="middle" fill="var(--muted-foreground)" fontSize="10" fontFamily="var(--font-mono)">Real-time stock tracking across all locations</text>
      {items.map((item, i) => {
        const y = 118 + i * 46;
        const isLow = item.level < 20;
        return (
          <g key={item.label}>
            <rect x="40" y={y} width="520" height="34" rx="3" fill="var(--background)" stroke="var(--border)" strokeWidth="1" />
            <text x="56" y={y + 16} fill="var(--foreground)" fontSize="9" fontFamily="var(--font-mono)">{item.label}</text>
            <text x="56" y={y + 27} fill="var(--muted-foreground)" fontSize="7" fontFamily="var(--font-mono)">{item.qty}</text>
            <rect x="320" y={y + 10} width="180" height="8" rx="2" fill="var(--border)" />
            <rect x="320" y={y + 10} width={180 * item.level / 100} height="8" rx="2" fill={isLow ? "#ef4444" : "var(--primary)"} opacity="0.8" />
            <text x="510" y={y + 18} fill={isLow ? "#ef4444" : "var(--primary)"} fontSize="8" fontFamily="var(--font-mono)">{item.level}%</text>
          </g>
        );
      })}
      <text x="16" y="330" fill="var(--muted-foreground)" fontSize="8" fontFamily="var(--font-mono)" letterSpacing="0.08em">INVENTORY MANAGEMENT SOFTWARE</text>
    </svg>
  );
}
