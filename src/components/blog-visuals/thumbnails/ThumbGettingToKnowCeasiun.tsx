export function ThumbGettingToKnowCeasiun() {
  return (
    <svg viewBox="0 0 600 338" xmlns="http://www.w3.org/2000/svg" style={{ width: "100%", height: "auto", display: "block" }}>
      <rect width="600" height="338" fill="var(--card, #0f1724)" />
      {Array.from({ length: 12 }).map((_, i) => (
        <line key={`v${i}`} x1={50 * i} y1="0" x2={50 * i} y2="338" stroke="var(--border, #1e2d3d)" strokeWidth="0.5" />
      ))}
      {Array.from({ length: 7 }).map((_, i) => (
        <line key={`h${i}`} x1="0" y1={50 * i} x2="600" y2={50 * i} stroke="var(--border, #1e2d3d)" strokeWidth="0.5" />
      ))}
      <circle cx="300" cy="140" r="38" fill="none" stroke="#00e5bf" strokeWidth="2" />
      <text x="300" y="146" textAnchor="middle" fontFamily="monospace" fontSize="13" fill="#00e5bf">CEASIUN</text>
      {[0,45,90,135,180,225,270,315].map((angle, i) => {
        const r = 90;
        const x = 300 + r * Math.cos((angle * Math.PI) / 180);
        const y = 140 + r * Math.sin((angle * Math.PI) / 180);
        return (
          <g key={i}>
            <line x1="300" y1="140" x2={x} y2={y} stroke="#00e5bf" strokeWidth="0.8" strokeOpacity="0.3" />
            <circle cx={x} cy={y} r="8" fill="var(--background, #0a0e14)" stroke="#00e5bf" strokeWidth="1.5" />
          </g>
        );
      })}
      <rect x="140" y="258" width="320" height="1" fill="#00e5bf" opacity="0.5" />
      <text x="300" y="284" textAnchor="middle" fontFamily="monospace" fontSize="11" fill="var(--muted-foreground, #8899aa)" letterSpacing="0.08em">CLIENT GUIDE</text>
      <text x="300" y="308" textAnchor="middle" fontFamily="monospace" fontSize="15" fontWeight="bold" fill="var(--foreground, #e8f0fe)">Getting to Know Ceasiun</text>
    </svg>
  );
}
export default ThumbGettingToKnowCeasiun;
