export default function ThumbGoogleAds() {
  const ads = [
    { title: "Custom Web Development — Ceasiun", url: "ceasiun.com", isYours: true },
    { title: "Professional Web Dev Services", url: "competitor.com", isYours: false },
  ];
  return (
    <svg role="img" aria-label="Google Ads campaign structure" viewBox="0 0 600 338" width="100%" xmlns="http://www.w3.org/2000/svg">
      <title>Google Ads for Business</title>
      <rect width="600" height="338" fill="var(--card)" rx="4" />
      <text x="16" y="26" fill="var(--muted-foreground)" fontSize="8" fontFamily="var(--font-mono)" letterSpacing="0.08em">DIGITAL MARKETING — PAID SEARCH</text>
      <line x1="16" y1="34" x2="584" y2="34" stroke="var(--border)" strokeWidth="0.5" />
      <text x="300" y="78" textAnchor="middle" fill="var(--foreground)" fontSize="24" fontFamily="var(--font-mono)" letterSpacing="0.04em">GOOGLE ADS</text>
      <text x="300" y="96" textAnchor="middle" fill="var(--muted-foreground)" fontSize="10" fontFamily="var(--font-mono)">Pay-per-click advertising on the world&#39;s largest search engine</text>
      <rect x="60" y="115" width="480" height="38" rx="4" fill="var(--background)" stroke="var(--border)" strokeWidth="1" />
      <text x="80" y="138" fill="var(--muted-foreground)" fontSize="11" fontFamily="sans-serif">web development company near me</text>
      <rect x="490" y="121" width="40" height="26" rx="3" fill="var(--primary)" />
      <text x="510" y="138" textAnchor="middle" fill="#0a0e14" fontSize="9" fontFamily="var(--font-mono)">Search</text>
      {ads.map((ad, i) => (
        <g key={i}>
          <rect x="60" y={170 + i * 56} width="480" height="44" rx="3"
            fill={ad.isYours ? "color-mix(in oklab, var(--primary) 6%, var(--background))" : "var(--background)"}
            stroke={ad.isYours ? "var(--primary)" : "var(--border)"} strokeWidth={ad.isYours ? 1.5 : 1} />
          <rect x="72" y={178 + i * 56} width="20" height="12" rx="2" fill={ad.isYours ? "var(--primary)" : "var(--border)"} opacity="0.4" />
          <text x="82" y={187 + i * 56} textAnchor="middle" fill={ad.isYours ? "var(--primary)" : "var(--muted-foreground)"} fontSize="6" fontFamily="var(--font-mono)">AD</text>
          <text x="100" y={186 + i * 56} fill={ad.isYours ? "var(--primary)" : "var(--foreground)"} fontSize="10" fontFamily="sans-serif">{ad.title}</text>
          <text x="100" y={200 + i * 56} fill="var(--muted-foreground)" fontSize="8" fontFamily="var(--font-mono)">{ad.url}</text>
        </g>
      ))}
      <text x="16" y="330" fill="var(--muted-foreground)" fontSize="8" fontFamily="var(--font-mono)" letterSpacing="0.08em">GOOGLE ADS — PAY PER CLICK ADVERTISING</text>
    </svg>
  );
}
