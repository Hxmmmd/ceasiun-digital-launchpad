export function ThumbServicesGuide() {
  const services = ["Website Dev", "App Dev", "Software", "Branding", "Marketing", "AI & Auto", "Managed", "Security"];
  return (
    <svg viewBox="0 0 600 338" xmlns="http://www.w3.org/2000/svg" style={{ width: "100%", height: "auto", display: "block" }}>
      <rect width="600" height="338" fill="var(--card, #0f1724)" />
      {Array.from({ length: 12 }).map((_, i) => (
        <line key={`v${i}`} x1={50 * i} y1="0" x2={50 * i} y2="338" stroke="var(--border, #1e2d3d)" strokeWidth="0.5" />
      ))}
      {Array.from({ length: 7 }).map((_, i) => (
        <line key={`h${i}`} x1="0" y1={50 * i} x2="600" y2={50 * i} stroke="var(--border, #1e2d3d)" strokeWidth="0.5" />
      ))}
      {services.map((s, i) => {
        const col = i % 4;
        const row = Math.floor(i / 4);
        const x = 60 + col * 125;
        const y = 50 + row * 70;
        return (
          <g key={s}>
            <rect x={x} y={y} width="105" height="40" rx="4" fill="var(--background, #0a0e14)" stroke={i === 0 ? "#00e5bf" : "var(--border, #1e2d3d)"} strokeWidth="1" />
            <text x={x + 52} y={y + 25} textAnchor="middle" fontFamily="monospace" fontSize="9" fill={i === 0 ? "#00e5bf" : "var(--muted-foreground, #8899aa)"}>{s}</text>
          </g>
        );
      })}
      <rect x="140" y="230" width="320" height="1" fill="#00e5bf" opacity="0.5" />
      <text x="300" y="256" textAnchor="middle" fontFamily="monospace" fontSize="11" fill="var(--muted-foreground, #8899aa)" letterSpacing="0.08em">CLIENT GUIDE</text>
      <text x="300" y="280" textAnchor="middle" fontFamily="monospace" fontSize="13" fontWeight="bold" fill="var(--foreground, #e8f0fe)">Complete Services Guide</text>
      <text x="300" y="302" textAnchor="middle" fontFamily="monospace" fontSize="10" fill="var(--muted-foreground, #8899aa)">What Ceasiun Offers</text>
    </svg>
  );
}
export default ThumbServicesGuide;
