export default function ThumbSEO() {
  const factors = [
    { label: "Content Relevance", w: 200 },
    { label: "Domain Authority", w: 160 },
    { label: "Page Speed", w: 140 },
    { label: "Mobile UX", w: 120 },
    { label: "Backlinks", w: 100 },
  ];
  return (
    <svg role="img" aria-label="SEO ranking factors" viewBox="0 0 600 338" width="100%" xmlns="http://www.w3.org/2000/svg">
      <title>SEO — Search Engine Optimisation</title>
      <rect width="600" height="338" fill="var(--card)" rx="4" />
      <text x="16" y="26" fill="var(--muted-foreground)" fontSize="8" fontFamily="var(--font-mono)" letterSpacing="0.08em">DIGITAL MARKETING — SEO</text>
      <line x1="16" y1="34" x2="584" y2="34" stroke="var(--border)" strokeWidth="0.5" />
      <text x="300" y="82" textAnchor="middle" fill="var(--foreground)" fontSize="26" fontFamily="var(--font-mono)" letterSpacing="0.04em">SEARCH RANKINGS</text>
      <text x="300" y="100" textAnchor="middle" fill="var(--muted-foreground)" fontSize="10" fontFamily="var(--font-mono)">Key factors that determine where your website appears in Google</text>
      {factors.map((f, i) => {
        const y = 118 + i * 36;
        return (
          <g key={f.label}>
            <text x="40" y={y + 13} fill="var(--foreground)" fontSize="9" fontFamily="var(--font-mono)">{f.label}</text>
            <rect x="220" y={y} width="300" height="20" rx="2" fill="var(--background)" stroke="var(--border)" strokeWidth="1" />
            <rect x="220" y={y} width={f.w} height="20" rx="2" fill={i === 0 ? "var(--primary)" : "color-mix(in oklab, var(--primary) 50%, var(--border))"} opacity="0.8" />
            <text x="528" y={y + 13} fill={i === 0 ? "var(--primary)" : "var(--muted-foreground)"} fontSize="9" fontFamily="var(--font-mono)">{Math.round(f.w / 2)}%</text>
          </g>
        );
      })}
      <text x="16" y="330" fill="var(--muted-foreground)" fontSize="8" fontFamily="var(--font-mono)" letterSpacing="0.08em">SEO — SEARCH ENGINE OPTIMISATION</text>
    </svg>
  );
}
