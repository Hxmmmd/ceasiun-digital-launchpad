export default function ThumbAPIIntegration() {
  const left = [
    { label: "CRM", y: 100 },
    { label: "E-commerce", y: 180 },
    { label: "Accounting", y: 260 },
  ];
  const right = [
    { label: "Inventory", y: 100 },
    { label: "WhatsApp", y: 180 },
    { label: "Shipping", y: 260 },
  ];
  const cx = 255, cy = 180;
  return (
    <svg role="img" aria-label="API integration connecting business systems" viewBox="0 0 600 338" width="100%" xmlns="http://www.w3.org/2000/svg">
      <title>API Integration</title>
      <rect width="600" height="338" fill="var(--card)" rx="4" />
      <text x="16" y="26" fill="var(--muted-foreground)" fontSize="8" fontFamily="var(--font-mono)" letterSpacing="0.08em">AI &amp; AUTOMATION — INTEGRATION</text>
      <line x1="16" y1="34" x2="584" y2="34" stroke="var(--border)" strokeWidth="0.5" />
      <circle cx={cx} cy={cy} r="38" fill="color-mix(in oklab, var(--primary) 10%, var(--background))" stroke="var(--primary)" strokeWidth="1.5" />
      <text x={cx} y={cy - 6} textAnchor="middle" fill="var(--primary)" fontSize="8" fontFamily="var(--font-mono)">API</text>
      <text x={cx} y={cy + 8} textAnchor="middle" fill="var(--primary)" fontSize="8" fontFamily="var(--font-mono)">INTEGRATION</text>
      {left.map((s) => (
        <g key={s.label}>
          <line x1={112} y1={s.y} x2={cx - 38} y2={cy} stroke="var(--border)" strokeWidth="1" strokeDasharray="4,3" />
          <rect x="48" y={s.y - 14} width="62" height="28" rx="3" fill="var(--background)" stroke="var(--border)" strokeWidth="1" />
          <text x="79" y={s.y + 4} textAnchor="middle" fill="var(--foreground)" fontSize="9" fontFamily="var(--font-mono)">{s.label}</text>
        </g>
      ))}
      {right.map((s) => (
        <g key={s.label}>
          <line x1={cx + 38} y1={cy} x2={460} y2={s.y} stroke="var(--border)" strokeWidth="1" strokeDasharray="4,3" />
          <rect x="460" y={s.y - 14} width="62" height="28" rx="3" fill="var(--background)" stroke="var(--border)" strokeWidth="1" />
          <text x="491" y={s.y + 4} textAnchor="middle" fill="var(--foreground)" fontSize="9" fontFamily="var(--font-mono)">{s.label}</text>
        </g>
      ))}
      <text x={cx} y="310" textAnchor="middle" fill="var(--muted-foreground)" fontSize="9" fontFamily="var(--font-mono)">Connected · Automated · Real-time</text>
      <text x="16" y="330" fill="var(--muted-foreground)" fontSize="8" fontFamily="var(--font-mono)" letterSpacing="0.08em">API INTEGRATION — BUSINESS SYSTEMS</text>
    </svg>
  );
}
