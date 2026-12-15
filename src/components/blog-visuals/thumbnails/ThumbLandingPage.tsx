export default function ThumbLandingPage() {
  const labels = [
    { text: "01 — HEADLINE", y: 90, lineY: 88, lineToY: 78 },
    { text: "02 — SOCIAL PROOF", y: 142, lineY: 140, lineToY: 138 },
    { text: "03 — CALL TO ACTION", y: 196, lineY: 194, lineToY: 191 },
    { text: "04 — FORM", y: 262, lineY: 260, lineToY: 258 },
  ];
  return (
    <svg role="img" aria-label="Landing page conversion elements" viewBox="0 0 600 338" width="100%" xmlns="http://www.w3.org/2000/svg">
      <title>Landing Page Development</title>
      <rect width="600" height="338" fill="var(--card)" rx="4" />
      <text x="16" y="26" fill="var(--muted-foreground)" fontSize="8" fontFamily="var(--font-mono)" letterSpacing="0.08em">WEBSITE DEVELOPMENT — CONVERSION</text>
      <line x1="16" y1="34" x2="584" y2="34" stroke="var(--border)" strokeWidth="0.5" />
      <rect x="60" y="50" width="300" height="260" rx="4" fill="var(--background)" stroke="var(--border)" strokeWidth="1" />
      <rect x="80" y="68" width="260" height="18" rx="2" fill="var(--foreground)" opacity="0.15" />
      <rect x="80" y="90" width="200" height="12" rx="2" fill="var(--muted-foreground)" opacity="0.2" />
      <rect x="80" y="118" width="260" height="40" rx="2" fill="color-mix(in oklab, var(--primary) 8%, var(--background))" stroke="color-mix(in oklab, var(--primary) 20%, var(--border))" strokeWidth="1" />
      <text x="90" y="136" fill="var(--primary)" fontSize="8" fontFamily="var(--font-mono)">&#9733;&#9733;&#9733;&#9733;&#9733;  Trusted by 200+ businesses</text>
      <rect x="80" y="175" width="140" height="32" rx="4" fill="var(--primary)" />
      <text x="150" y="195" textAnchor="middle" fill="#0a0e14" fontSize="10" fontFamily="var(--font-mono)">Get a Quote &#8594;</text>
      <rect x="80" y="224" width="260" height="68" rx="2" fill="var(--background)" stroke="var(--border)" strokeWidth="1" />
      <rect x="90" y="234" width="240" height="14" rx="2" fill="var(--border)" opacity="0.5" />
      <rect x="90" y="254" width="240" height="14" rx="2" fill="var(--border)" opacity="0.5" />
      <rect x="90" y="274" width="100" height="12" rx="2" fill="var(--primary)" opacity="0.8" />
      {labels.map((l) => (
        <g key={l.text}>
          <text x="390" y={l.y} fill="var(--primary)" fontSize="9" fontFamily="var(--font-mono)">{l.text}</text>
          <line x1="380" y1={l.lineY} x2="362" y2={l.lineToY} stroke="var(--border)" strokeWidth="0.8" strokeDasharray="3,2" />
        </g>
      ))}
      <text x="16" y="330" fill="var(--muted-foreground)" fontSize="8" fontFamily="var(--font-mono)" letterSpacing="0.08em">LANDING PAGE DEVELOPMENT — CONVERSION DESIGN</text>
    </svg>
  );
}
