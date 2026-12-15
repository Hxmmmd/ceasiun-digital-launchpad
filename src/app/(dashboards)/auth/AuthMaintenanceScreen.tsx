import Link from "next/link";

export default function AuthMaintenanceScreen() {
    return (
        <div className="maint-root">
            <div className="maint-bg-grid" aria-hidden="true" />

            <div className="maint-inner">
                {/* Logo */}
                <div className="maint-logo-row">
                    <img src="/ceasiun-logo.svg" alt="Ceasiun" width={18} height={18} />
                    <span className="maint-brand">Ceasiun</span>
                </div>

                {/* Status badge */}
                <div className="maint-status-badge">
                    <span className="maint-status-dot" aria-hidden="true" />
                    <span>Authentication Disabled</span>
                </div>

                {/* Icon */}
                <div className="maint-icon-wrap" aria-hidden="true">
                    <svg viewBox="0 0 80 80" className="maint-lock-svg" xmlns="http://www.w3.org/2000/svg">
                        <rect x="8" y="8" width="64" height="64" rx="6" stroke="#1a2235" strokeWidth="1" fill="none" />
                        <path d="M28 36 L28 26 Q28 18 40 18 Q52 18 52 26 L52 36" stroke="#2d3f54" strokeWidth="1.5" strokeLinecap="round" fill="none" />
                        <rect x="20" y="36" width="40" height="28" rx="5" fill="#0d1420" stroke="#00e5bf" strokeWidth="1" />
                        <circle cx="40" cy="47" r="4.5" fill="none" stroke="#00e5bf" strokeWidth="1.2" />
                        <line x1="40" y1="51.5" x2="40" y2="57" stroke="#00e5bf" strokeWidth="1.4" strokeLinecap="round" />
                    </svg>
                </div>

                {/* Heading */}
                <h1 className="maint-heading">
                    Authentication Temporarily Disabled
                </h1>

                {/* Description */}
                <p className="maint-desc">
                    Our authentication system is currently undergoing development
                    and maintenance. Login access is temporarily unavailable while
                    we prepare our platform. Please check back later.
                </p>

                {/* Back link */}
                <Link href="/" className="maint-back-link">
                    ← Return to Ceasiun
                </Link>

                {/* Footer */}
                <p className="maint-footer">ceasiun.com</p>
            </div>
        </div>
    );
}
