export function ThumbChoosingServices() {
  return (
    <svg viewBox="0 0 600 338" xmlns="http://www.w3.org/2000/svg" style={{ width: "100%", height: "auto", display: "block" }}>
      <rect width="600" height="338" fill="var(--card, #0f1724)" />
      {Array.from({ length: 12 }).map((_, i) => (
        <line key={`v${i}`} x1={50 * i} y1="0" x2={50 * i} y2="338" stroke="var(--border, #1e2d3d)" strokeWidth="0.5" />
      ))}
      <rect x="225" y="30" width="150" height="36" rx="18" fill="#00e5bf" opacity="0.15" stroke="#00e5bf" strokeWidth="1.5" />
      <text x="300" y="53" textAnchor="middle" fontFamily="monospace" fontSize="10" fill="#00e5bf">What do you need?</text>
      <line x1="300" y1="66" x2="150" y2="110" stroke="#00e5bf" strokeWidth="1" strokeOpacity="0.4" />
      <line x1="300" y1="66" x2="300" y2="110" stroke="#00e5bf" strokeWidth="1" strokeOpacity="0.4" />
      <line x1="300" y1="66" x2="450" y2="110" stroke="#00e5bf" strokeWidth="1" strokeOpacity="0.4" />
      {[
        { x: 75, label: "New business" },
        { x: 225, label: "More customers" },
        { x: 375, label: "Better systems" },
        { x: 525, label: "Build an app" },
      ].map(({ x, label }, i) => (
        <g key={label}>
          {i === 3 && <line x1="300" y1="66" x2={x} y2="110" stroke="#00e5bf" strokeWidth="1" strokeOpacity="0.4" />}
          <rect x={x - 55} y="110" width="110" height="30" rx="4" fill="var(--background, #0a0e14)" stroke="var(--border, #1e2d3d)" strokeWidth="1" />
          <text x={x} y="130" textAnchor="middle" fontFamily="monospace" fontSize="8" fill="var(--muted-foreground, #8899aa)">{label}</text>
        </g>
      ))}
      {[
        { x: 75, label: "Branding + Site" },
        { x: 225, label: "Ads + SEO + Social" },
        { x: 375, label: "CRM + ERP + Auto" },
        { x: 525, label: "iOS / Android" },
      ].map(({ x, label }) => (
        <g key={label}>
          <line x1={x} y1="140" x2={x} y2="175" stroke="#00e5bf" strokeWidth="0.8" strokeOpacity="0.3" />
          <rect x={x - 55} y="175" width="110" height="28" rx="4" fill="var(--card, #0f1724)" stroke="#00e5bf" strokeWidth="0.8" strokeOpacity="0.5" />
          <text x={x} y="193" textAnchor="middle" fontFamily="monospace" fontSize="7.5" fill="#00e5bf" opacity="0.8">{label}</text>
        </g>
      ))}
      <rect x="140" y="230" width="320" height="1" fill="#00e5bf" opacity="0.5" />
      <text x="300" y="256" textAnchor="middle" fontFamily="monospace" fontSize="11" fill="var(--muted-foreground, #8899aa)" letterSpacing="0.08em">CLIENT GUIDE</text>
      <text x="300" y="280" textAnchor="middle" fontFamily="monospace" fontSize="13" fontWeight="bold" fill="var(--foreground, #e8f0fe)">Choosing the Right Services</text>
      <text x="300" y="302" textAnchor="middle" fontFamily="monospace" fontSize="10" fill="var(--muted-foreground, #8899aa)">For Your Business</text>
    </svg>
  );
}
export default ThumbChoosingServices;
