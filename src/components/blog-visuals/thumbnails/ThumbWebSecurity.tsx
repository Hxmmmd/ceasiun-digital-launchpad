export default function ThumbWebSecurity() {
  const layers = [
    { label: "WAF — Web Application Firewall", active: true },
    { label: "SSL/TLS Encryption", active: true },
    { label: "Input Validation", active: true },
    { label: "Authentication & Access Control", active: false },
    { label: "Database Security", active: false },
  ];
  return (
    <svg role="img" aria-label="Website security layers" viewBox="0 0 600 338" width="100%" xmlns="http://www.w3.org/2000/svg">
      <title>Website Security for Business</title>
      <rect width="600" height="338" fill="var(--card)" rx="4" />
      <text x="16" y="26" fill="var(--muted-foreground)" fontSize="8" fontFamily="var(--font-mono)" letterSpacing="0.08em">CYBER SECURITY — WEBSITE PROTECTION</text>
      <line x1="16" y1="34" x2="584" y2="34" stroke="var(--border)" strokeWidth="0.5" />
      <text x="300" y="80" textAnchor="middle" fill="var(--foreground)" fontSize="22" fontFamily="var(--font-mono)" letterSpacing="0.04em">SECURITY LAYERS</text>
      <text x="300" y="98" textAnchor="middle" fill="var(--muted-foreground)" fontSize="10" fontFamily="var(--font-mono)">Defence in depth — multiple protection layers</text>
      {layers.map((l, i) => (
        <g key={l.label}>
          <rect x="80" y={116 + i * 38} width="440" height="28" rx="3"
            fill={l.active ? "color-mix(in oklab, var(--primary) 8%, var(--background))" : "var(--background)"}
            stroke={l.active ? "var(--primary)" : "var(--border)"} strokeWidth={l.active ? 1.5 : 1} />
          <circle cx="100" cy={130 + i * 38} r="5" fill={l.active ? "var(--primary)" : "var(--border)"} opacity="0.7" />
          <text x="116" y={134 + i * 38} fill={l.active ? "var(--foreground)" : "var(--muted-foreground)"} fontSize="9" fontFamily="var(--font-mono)">{l.label}</text>
        </g>
      ))}
      <text x="16" y="330" fill="var(--muted-foreground)" fontSize="8" fontFamily="var(--font-mono)" letterSpacing="0.08em">WEBSITE SECURITY — CEASIUN CYBER SECURITY</text>
    </svg>
  );
}
