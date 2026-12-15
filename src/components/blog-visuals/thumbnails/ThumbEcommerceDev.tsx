export default function ThumbEcommerceDev() {
  const steps = ["Products", "Cart", "Checkout", "Payment", "Orders"];
  return (
    <svg role="img" aria-label="E-commerce website development flow" viewBox="0 0 600 338" width="100%" xmlns="http://www.w3.org/2000/svg">
      <title>E-commerce Website Development</title>
      <rect width="600" height="338" fill="var(--card)" rx="4" />
      <text x="16" y="26" fill="var(--muted-foreground)" fontSize="8" fontFamily="var(--font-mono)" letterSpacing="0.08em">WEBSITE DEVELOPMENT — E-COMMERCE</text>
      <line x1="16" y1="34" x2="584" y2="34" stroke="var(--border)" strokeWidth="0.5" />
      <text x="300" y="85" textAnchor="middle" fill="var(--foreground)" fontSize="26" fontFamily="var(--font-mono)" letterSpacing="0.04em">ONLINE STORE</text>
      <text x="300" y="105" textAnchor="middle" fill="var(--muted-foreground)" fontSize="10" fontFamily="var(--font-mono)">From product catalogue to payment to fulfilment</text>
      {steps.map((s, i) => {
        const x = 50 + i * 103;
        const isLast = i === steps.length - 1;
        return (
          <g key={s}>
            <rect x={x} y="135" width="88" height="52" rx="4"
              fill={i === 2 ? "color-mix(in oklab, var(--primary) 12%, var(--background))" : "var(--background)"}
              stroke={i === 2 ? "var(--primary)" : "var(--border)"} strokeWidth={i === 2 ? 1.5 : 1} />
            <text x={x + 44} y="166" textAnchor="middle" fill={i === 2 ? "var(--primary)" : "var(--foreground)"} fontSize="10" fontFamily="var(--font-mono)">{s}</text>
            {!isLast && (
              <>
                <line x1={x + 88} y1="161" x2={x + 101} y2="161" stroke="var(--border)" strokeWidth="1" />
                <polygon points={`${x+101},157 ${x+105},161 ${x+101},165`} fill="var(--border)" />
              </>
            )}
          </g>
        );
      })}
      <rect x="130" y="225" width="340" height="60" rx="4" fill="var(--background)" stroke="var(--border)" strokeWidth="1" />
      <text x="300" y="249" textAnchor="middle" fill="var(--muted-foreground)" fontSize="8" fontFamily="var(--font-mono)">SECURE PAYMENT</text>
      <text x="300" y="265" textAnchor="middle" fill="var(--foreground)" fontSize="12" fontFamily="var(--font-mono)">Stripe · PayPal · Local Gateways</text>
      <text x="16" y="330" fill="var(--muted-foreground)" fontSize="8" fontFamily="var(--font-mono)" letterSpacing="0.08em">E-COMMERCE DEVELOPMENT — CEASIUN</text>
    </svg>
  );
}
