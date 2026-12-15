export default function EcommercePaymentVisual() {
    return (
        <svg
            role="img"
            aria-label="E-commerce payment flow diagram"
            viewBox="0 0 500 300"
            width="100%"
            xmlns="http://www.w3.org/2000/svg"
        >
            <title>E-commerce Payment Infrastructure</title>
            <desc>Checkout flow showing cart to multi-gateway payment routing with confirmation</desc>

            {/* Background */}
            <rect width="500" height="300" fill="var(--card)" rx="4" />

            {/* Grid lines */}
            <line x1="0" y1="150" x2="500" y2="150" stroke="var(--border)" strokeWidth="0.5" strokeDasharray="4 4" />

            {/* Cart box */}
            <rect x="20" y="110" width="80" height="80" rx="2" fill="var(--background)" stroke="var(--border)" strokeWidth="1" />
            <text x="60" y="143" textAnchor="middle" fill="var(--muted-foreground)" fontSize="8" fontFamily="var(--font-mono)" letterSpacing="0.08em">CART</text>
            <text x="60" y="158" textAnchor="middle" fill="var(--foreground)" fontSize="10" fontFamily="var(--font-mono)">$</text>
            <text x="60" y="172" textAnchor="middle" fill="var(--muted-foreground)" fontSize="7" fontFamily="var(--font-mono)">3 items</text>

            {/* Arrow from cart to gateway router */}
            <line x1="100" y1="150" x2="145" y2="150" stroke="var(--primary)" strokeWidth="1.5" />
            <polygon points="145,146 153,150 145,154" fill="var(--primary)" />

            {/* Gateway router box */}
            <rect x="153" y="118" width="90" height="64" rx="2" fill="var(--background)" stroke="var(--primary)" strokeWidth="1.5" />
            <text x="198" y="140" textAnchor="middle" fill="var(--primary)" fontSize="7" fontFamily="var(--font-mono)" letterSpacing="0.08em">PAYMENT</text>
            <text x="198" y="153" textAnchor="middle" fill="var(--primary)" fontSize="7" fontFamily="var(--font-mono)" letterSpacing="0.08em">ROUTER</text>
            <text x="198" y="167" textAnchor="middle" fill="var(--muted-foreground)" fontSize="6" fontFamily="var(--font-mono)">multi-gateway</text>

            {/* Three branches */}
            {/* Stripe branch */}
            <line x1="243" y1="135" x2="300" y2="90" stroke="var(--border)" strokeWidth="1" />
            <rect x="300" y="68" width="80" height="44" rx="2" fill="var(--background)" stroke="var(--border)" strokeWidth="1" />
            <text x="340" y="86" textAnchor="middle" fill="var(--foreground)" fontSize="8" fontFamily="var(--font-mono)">Stripe</text>
            <text x="340" y="100" textAnchor="middle" fill="var(--muted-foreground)" fontSize="7" fontFamily="var(--font-mono)">International</text>

            {/* JazzCash branch */}
            <line x1="243" y1="150" x2="300" y2="150" stroke="var(--border)" strokeWidth="1" />
            <rect x="300" y="128" width="80" height="44" rx="2" fill="var(--background)" stroke="var(--border)" strokeWidth="1" />
            <text x="340" y="146" textAnchor="middle" fill="var(--foreground)" fontSize="8" fontFamily="var(--font-mono)">JazzCash</text>
            <text x="340" y="160" textAnchor="middle" fill="var(--muted-foreground)" fontSize="7" fontFamily="var(--font-mono)">Mobile wallet</text>

            {/* COD branch */}
            <line x1="243" y1="165" x2="300" y2="210" stroke="var(--border)" strokeWidth="1" />
            <rect x="300" y="188" width="80" height="44" rx="2" fill="var(--background)" stroke="var(--border)" strokeWidth="1" />
            <text x="340" y="206" textAnchor="middle" fill="var(--foreground)" fontSize="8" fontFamily="var(--font-mono)">COD</text>
            <text x="340" y="220" textAnchor="middle" fill="var(--muted-foreground)" fontSize="7" fontFamily="var(--font-mono)">Cash on delivery</text>

            {/* Arrows from branches to confirmation */}
            <line x1="380" y1="90" x2="420" y2="135" stroke="var(--border)" strokeWidth="1" />
            <line x1="380" y1="150" x2="420" y2="150" stroke="var(--border)" strokeWidth="1" />
            <line x1="380" y1="210" x2="420" y2="165" stroke="var(--border)" strokeWidth="1" />

            {/* Confirmation box */}
            <rect x="420" y="120" width="60" height="60" rx="2" fill="color-mix(in oklab, var(--primary) 15%, var(--background))" stroke="var(--primary)" strokeWidth="1.5" />
            <text x="450" y="143" textAnchor="middle" fill="var(--primary)" fontSize="7" fontFamily="var(--font-mono)" letterSpacing="0.08em">ORDER</text>
            <text x="450" y="156" textAnchor="middle" fill="var(--primary)" fontSize="7" fontFamily="var(--font-mono)" letterSpacing="0.08em">CONFIRMED</text>
            {/* Checkmark */}
            <path d="M442 163 L447 168 L458 157" stroke="var(--primary)" strokeWidth="1.5" fill="none" />

            {/* Label */}
            <text x="10" y="290" fill="var(--muted-foreground)" fontSize="7" fontFamily="var(--font-mono)" letterSpacing="0.08em">PAYMENT INFRASTRUCTURE ARCHITECTURE</text>
        </svg>
    );
}
