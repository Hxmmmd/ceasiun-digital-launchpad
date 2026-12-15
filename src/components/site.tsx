"use client";
import Link from "next/link";
import {
    ArrowUpRight,
    Bot,
    Briefcase,
    Building2,
    ChevronDown,
    Code2,
    Facebook,
    FolderKanban,
    GitBranch,
    Globe,
    Home,
    Info,
    Instagram,
    Lightbulb,
    Linkedin,
    Lock,
    LogIn,
    Mail,
    MapPin,
    Menu,
    MessageCircle,
    Music2,
    Newspaper,
    Package,
    Phone,
    Plug,
    Search,
    Settings2,
    Share2,
    ShieldCheck,
    ShoppingBag,
    TrendingUp,
    Twitter,
    User,
    Users,
    Workflow,
    X,
    Youtube,
    Zap,
} from "lucide-react";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState, type ReactNode } from "react";
import { Button } from "@/components/ui/button";
import {
    ctaContent,
    services,
    servicesNav,
    companyNav,
    siteSettings,
} from "@/data/site-data";

function whatsappHref(value: string) {
    if (value.startsWith("http")) return value;
    return `https://wa.me/${value.replace(/[^\d]/g, "")}`;
}

function phoneHref(value: string) {
    return `tel:${value.replace(/[^\d+]/g, "")}`;
}

export function Header() {
    const pathname = usePathname();
    const [open, setOpen] = useState(false);
    const [menuVisible, setMenuVisible] = useState(false);
    const [scrollHidden, setScrollHidden] = useState(false);
    const [mobileSection, setMobileSection] = useState<
        "services" | "company" | null
    >(null);
    const [svcOpen, setSvcOpen] = useState(false);
    const svcCloseTimer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);
    const [cmpOpen, setCmpOpen] = useState(false);
    const cmpCloseTimer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);
    const settings = siteSettings;

    const openSvc = () => { clearTimeout(svcCloseTimer.current); setSvcOpen(true); };
    const closeSvc = () => { svcCloseTimer.current = setTimeout(() => setSvcOpen(false), 90); };
    const openCmp = () => { clearTimeout(cmpCloseTimer.current); setCmpOpen(true); };
    const closeCmp = () => { cmpCloseTimer.current = setTimeout(() => setCmpOpen(false), 90); };

    useEffect(() => {
        if (typeof window === "undefined") return;

        let lastScrollY = window.scrollY;
        let ticking = false;
        const SCROLL_THRESHOLD = 8;

        const handleScroll = () => {
            if (ticking) return;
            ticking = true;
            window.requestAnimationFrame(() => {
                if (window.innerWidth >= 700) {
                    setScrollHidden(false);
                    ticking = false;
                    return;
                }
                const currentScrollY = window.scrollY;
                const diff = currentScrollY - lastScrollY;
                if (currentScrollY <= 20) {
                    setScrollHidden(false);
                } else if (Math.abs(diff) >= SCROLL_THRESHOLD) {
                    if (diff > 0 && currentScrollY > 60) {
                        setScrollHidden(true);
                    } else if (diff < 0) {
                        setScrollHidden(false);
                    }
                }
                lastScrollY = Math.max(0, currentScrollY);
                ticking = false;
            });
        };

        const handleResize = () => {
            if (window.innerWidth >= 700) setScrollHidden(false);
        };

        window.addEventListener("scroll", handleScroll, { passive: true });
        window.addEventListener("resize", handleResize, { passive: true });
        return () => {
            window.removeEventListener("scroll", handleScroll);
            window.removeEventListener("resize", handleResize);
        };
    }, [pathname]);

    useEffect(() => {
        if (open) {
            setMenuVisible(true);
            return;
        }
        const timeout = window.setTimeout(() => setMenuVisible(false), 420);
        return () => window.clearTimeout(timeout);
    }, [open]);

    const closeMenu = () => {
        setOpen(false);
        setMobileSection(null);
        setSvcOpen(false);
        setCmpOpen(false);
    };

    useEffect(() => {
        if (!svcOpen) return;
        const handler = (e: KeyboardEvent) => { if (e.key === "Escape") setSvcOpen(false); };
        document.addEventListener("keydown", handler);
        return () => document.removeEventListener("keydown", handler);
    }, [svcOpen]);

    useEffect(() => {
        if (!cmpOpen) return;
        const handler = (e: KeyboardEvent) => { if (e.key === "Escape") setCmpOpen(false); };
        document.addEventListener("keydown", handler);
        return () => document.removeEventListener("keydown", handler);
    }, [cmpOpen]);

    useEffect(() => {
        document.body.style.overflow = open ? "hidden" : "";
        return () => {
            document.body.style.overflow = "";
        };
    }, [open]);

    const toggleSection = (section: "services" | "company") =>
        setMobileSection((prev) => (prev === section ? null : section));

    return (
        <header
            className={`${menuVisible ? "site-header is-open" : "site-header"} ${!open && menuVisible ? "is-closing" : ""} ${scrollHidden && !open && !menuVisible ? "is-scroll-hidden" : ""}`}
        >
            <div className="shell nav-row">
                <Link
                    href="/"
                    className="wordmark"
                    aria-label={`${settings.siteName} Home`}
                    onClick={closeMenu}
                >
                    <img src="/ceasiun-logo.svg" alt="" />
                    <span className="wordmark-name">{settings.siteName}</span>
                </Link>

                <nav className="desktop-nav" aria-label="Main navigation">
                    {/* Services — mega-menu */}
                    <div
                        className="nav-item nav-has-mega"
                        onMouseEnter={openSvc}
                        onMouseLeave={closeSvc}
                    >
                        <div className="nav-svc-trigger-group">
                            <Link
                                href="/services"
                                className="nav-trigger nav-svc-link"
                                onClick={() => setSvcOpen(false)}
                            >
                                Services
                            </Link>
                            <button
                                className="nav-svc-chevron"
                                aria-label="Toggle services menu"
                                aria-haspopup="menu"
                                aria-expanded={svcOpen}
                                onClick={() => setSvcOpen((v) => !v)}
                            >
                                <ChevronDown size={13} aria-hidden="true" />
                            </button>
                        </div>
                        <div className={`mega-menu${svcOpen ? " mega-menu--open" : ""}`} role="menu">
                            {servicesNav.map((section, si) => {
                                const SectionIcon =
                                    [Code2, TrendingUp, Bot, Settings2][si] ??
                                    Code2;
                                return (
                                    <div
                                        key={section.section}
                                        className="mega-col"
                                    >
                                        <span className="mega-section-label">
                                            <SectionIcon
                                                size={12}
                                                strokeWidth={2}
                                                aria-hidden="true"
                                            />
                                            {section.section}
                                        </span>
                                        {section.items.map((item) => {
                                            const ItemIcon = item.icon;
                                            if (
                                                "subItems" in item &&
                                                item.subItems
                                            ) {
                                                return (
                                                    <div
                                                        key={item.href}
                                                        className="mega-group"
                                                    >
                                                        <Link
                                                            href={item.href}
                                                            className="mega-link mega-group-header"
                                                            role="menuitem"
                                                        >
                                                            <span className="mega-link-icon">
                                                                <ItemIcon
                                                                    size={13}
                                                                    strokeWidth={
                                                                        1.8
                                                                    }
                                                                    aria-hidden="true"
                                                                />
                                                            </span>
                                                            <span className="mega-link-text">
                                                                <strong>
                                                                    {item.label}
                                                                </strong>
                                                                <span>
                                                                    {item.desc}
                                                                </span>
                                                            </span>
                                                        </Link>
                                                        <div className="mega-sublist">
                                                            {item.subItems.map(
                                                                (sub) => {
                                                                    const SubIcon =
                                                                        sub.icon;
                                                                    return (
                                                                        <Link
                                                                            key={
                                                                                sub.href
                                                                            }
                                                                            href={
                                                                                sub.href
                                                                            }
                                                                            className="mega-sublink"
                                                                            role="menuitem"
                                                                        >
                                                                            <SubIcon
                                                                                size={
                                                                                    11
                                                                                }
                                                                                strokeWidth={
                                                                                    1.8
                                                                                }
                                                                                aria-hidden="true"
                                                                            />
                                                                            {
                                                                                sub.label
                                                                            }
                                                                        </Link>
                                                                    );
                                                                },
                                                            )}
                                                        </div>
                                                    </div>
                                                );
                                            }
                                            return (
                                                <Link
                                                    key={item.href}
                                                    href={item.href}
                                                    className="mega-link"
                                                    role="menuitem"
                                                >
                                                    <span className="mega-link-icon">
                                                        <ItemIcon
                                                            size={13}
                                                            strokeWidth={1.8}
                                                            aria-hidden="true"
                                                        />
                                                    </span>
                                                    <span className="mega-link-text">
                                                        <strong>
                                                            {item.label}
                                                        </strong>
                                                        <span>{item.desc}</span>
                                                    </span>
                                                </Link>
                                            );
                                        })}
                                    </div>
                                );
                            })}
                        </div>
                    </div>

                    <Link
                        href="/work"
                        className={pathname === "/work" ? "active" : undefined}
                        aria-current={pathname === "/work" ? "page" : undefined}
                    >
                        Work
                    </Link>

                    <Link
                        href="/products"
                        className={
                            pathname === "/products" ? "active" : undefined
                        }
                        aria-current={
                            pathname === "/products" ? "page" : undefined
                        }
                    >
                        Products
                    </Link>

                    {/* Company — mega panel */}
                    <div
                        className="nav-item nav-has-mega company-nav-item"
                        onMouseEnter={openCmp}
                        onMouseLeave={closeCmp}
                    >
                        <div className="nav-svc-trigger-group">
                            <Link
                                href="/company"
                                className="nav-trigger nav-svc-link"
                                onClick={() => setCmpOpen(false)}
                            >
                                Company
                            </Link>
                            <button
                                className="nav-svc-chevron"
                                aria-label="Toggle company menu"
                                aria-haspopup="menu"
                                aria-expanded={cmpOpen}
                                onClick={() => setCmpOpen((v) => !v)}
                            >
                                <ChevronDown size={13} aria-hidden="true" />
                            </button>
                        </div>
                        <div className={`company-mega-panel${cmpOpen ? " company-mega-panel--open" : ""}`} role="navigation" aria-label="Company navigation">
                            <div className="company-mega-links">
                                {companyNav.map((item, ci) => {
                                    const CompanyIcon =
                                        [Building2, Users, Workflow, Briefcase][
                                            ci
                                        ] ?? Info;
                                    return (
                                        <Link
                                            key={item.href}
                                            href={item.href}
                                            className="company-mega-link"
                                        >
                                            <span
                                                className="company-mega-link-icon"
                                                aria-hidden="true"
                                            >
                                                <CompanyIcon
                                                    size={15}
                                                    strokeWidth={1.7}
                                                />
                                            </span>
                                            <span className="company-mega-link-text">
                                                <strong>{item.label}</strong>
                                                <span>{item.desc}</span>
                                            </span>
                                        </Link>
                                    );
                                })}
                            </div>
                            <div className="company-mega-panel-info">
                                <div className="company-mega-panel-logo">
                                    <img
                                        src="/ceasiun-logo.svg"
                                        alt=""
                                        aria-hidden="true"
                                    />
                                    <strong>Ceasiun</strong>
                                </div>
                                <p className="company-mega-panel-blurb">
                                    Your digital growth partner — engineering, marketing, automation, and managed operations.
                                </p>
                                <div className="company-mega-panel-stats">
                                    <div className="company-mega-panel-stat">
                                        <strong>21</strong>
                                        <span>Team members</span>
                                    </div>
                                    <div className="company-mega-panel-stat">
                                        <strong>5+</strong>
                                        <span>Years operating</span>
                                    </div>
                                    <div className="company-mega-panel-stat">
                                        <strong>50+</strong>
                                        <span>Clients served</span>
                                    </div>
                                </div>
                                <Link
                                    href="/start-project"
                                    className="company-mega-cta"
                                >
                                    Work with us{" "}
                                    <ArrowUpRight size={12} />
                                </Link>
                            </div>
                        </div>
                    </div>

                    <Link
                        href="/blog"
                        className={pathname === "/blog" ? "active" : undefined}
                        aria-current={pathname === "/blog" ? "page" : undefined}
                    >
                        Blog
                    </Link>

                    <Link
                        href="/contact"
                        className={
                            pathname === "/contact" ? "active" : undefined
                        }
                        aria-current={
                            pathname === "/contact" ? "page" : undefined
                        }
                    >
                        Contact
                    </Link>
                </nav>

                <div className="nav-actions">
                    <Button asChild size="lg" className="project-cta">
                        <Link href="/start-project">
                            {settings.headerCta} <ArrowUpRight />
                        </Link>
                    </Button>
                    <Link
                        href="/auth"
                        className="header-login"
                        aria-label="Login"
                    >
                        <User className="w-5 h-5" />
                    </Link>
                    <Button
                        className="menu-btn"
                        variant="ghost"
                        size="icon"
                        aria-label="Toggle navigation menu"
                        onClick={() => setOpen(!open)}
                    >
                        {open ? <X /> : <Menu />}
                    </Button>
                </div>
            </div>

            {menuVisible && (
                <nav
                    className={`mobile-nav ${!open ? "is-closing" : ""}`}
                    aria-label="Mobile navigation"
                >
                    <div className="mobile-nav-links">
                        <Link href="/" onClick={closeMenu}>
                            <Home className="mobile-nav-icon" />
                            <span>Home</span>
                        </Link>

                        <div className="mobile-svc-row">
                            <Link href="/services" className="mobile-svc-link" onClick={closeMenu}>
                                <Briefcase className="mobile-nav-icon" style={{ width: 18, height: 18 }} />
                                Services
                            </Link>
                            <button
                                className="mobile-svc-toggle"
                                aria-expanded={mobileSection === "services"}
                                aria-label="Toggle services submenu"
                                onClick={() => toggleSection("services")}
                            >
                                <ChevronDown size={16} />
                            </button>
                        </div>
                        {mobileSection === "services" && (
                            <div className="mobile-nav-submenu">
                                {servicesNav
                                    .flatMap((s) => s.items)
                                    .map((item) => (
                                        <Link
                                            key={item.href}
                                            href={item.href}
                                            onClick={closeMenu}
                                        >
                                            {item.label}
                                        </Link>
                                    ))}
                            </div>
                        )}

                        <Link href="/work" onClick={closeMenu}>
                            <FolderKanban className="mobile-nav-icon" />
                            <span>Work</span>
                        </Link>

                        <Link href="/products" onClick={closeMenu}>
                            <Package className="mobile-nav-icon" />
                            <span>Products</span>
                        </Link>

                        <div className="mobile-svc-row">
                            <Link href="/company" className="mobile-svc-link" onClick={closeMenu}>
                                <Users className="mobile-nav-icon" style={{ width: 18, height: 18 }} />
                                Company
                            </Link>
                            <button
                                className="mobile-svc-toggle"
                                aria-expanded={mobileSection === "company"}
                                aria-label="Toggle company submenu"
                                onClick={() => toggleSection("company")}
                            >
                                <ChevronDown size={16} />
                            </button>
                        </div>
                        {mobileSection === "company" && (
                            <div className="mobile-nav-submenu">
                                {companyNav.map((item) => (
                                    <Link
                                        key={item.href}
                                        href={item.href}
                                        onClick={closeMenu}
                                    >
                                        {item.label}
                                    </Link>
                                ))}
                            </div>
                        )}

                        <Link href="/blog" onClick={closeMenu}>
                            <Newspaper className="mobile-nav-icon" />
                            <span>Blog</span>
                        </Link>

                        <Link href="/contact" onClick={closeMenu}>
                            <Mail className="mobile-nav-icon" />
                            <span>Contact</span>
                        </Link>
                    </div>

                    <div className="mobile-nav-footer">
                        <Button
                            asChild
                            size="lg"
                            className="project-cta w-full text-black font-bold"
                        >
                            <Link href="/start-project" onClick={closeMenu}>
                                {settings.headerCta}{" "}
                                <ArrowUpRight className="text-black" />
                            </Link>
                        </Button>
                        <Button
                            asChild
                            size="lg"
                            className="mobile-login-btn w-full font-bold"
                        >
                            <Link href="/auth" onClick={closeMenu}>
                                <LogIn className="w-4 h-4" />
                                <span>Login</span>
                                <ArrowUpRight className="w-4 h-4" />
                            </Link>
                        </Button>
                    </div>
                </nav>
            )}
        </header>
    );
}

export function Footer() {
    const settings = siteSettings;

    return (
        <footer className="footer">
            <div className="shell footer-grid">
                {/* Brand */}
                <div>
                    <div className="footer-brand-lockup">
                        <Link
                            href="/"
                            className="wordmark footer-wordmark"
                            aria-label={`${settings.siteName} Home`}
                        >
                            <img src="/ceasiun-logo.svg" alt="" />
                        </Link>
                        <h2 className="footer-brand-heading">
                            {settings.siteName}
                        </h2>
                    </div>
                    <p>{settings.footerBlurb}</p>
                    <div className="footer-location">
                        <div className="footer-map-frame">
                            <iframe
                                title="Map to Ceasiun's Karachi office"
                                src="https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d3620.400283959781!2d67.00501277445741!3d24.850174777936!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x3eb33ff9dd4d6471%3A0xd1c0173002762743!2sCeasiun!5e0!3m2!1sen!2s!4v1790140401067!5m2!1sen!2s"
                                loading="lazy"
                                referrerPolicy="no-referrer-when-downgrade"
                            />
                        </div>
                        <a
                            className="footer-address"
                            href="https://www.google.com/maps/search/?api=1&query=Ceasiun%2C+Uni+Plaza%2C+I.+I.+Chundrigar+Road%2C+Karachi"
                            target="_blank"
                            rel="noreferrer"
                        >
                            <MapPin size={16} aria-hidden="true" />
                            <span>
                                <strong>Karachi Office</strong>
                                <span>Suite #1020, 10th Floor, Uni Plaza<br />I. I. Chundrigar Road, Karachi</span>
                            </span>
                            <ArrowUpRight size={14} aria-hidden="true" />
                        </a>
                    </div>
                </div>

                {/* Services */}
                <div className="footer-nav-col">
                    <b>Services</b>
                    {services.map((s) => (
                        <Link key={s.slug} href={`/services/${s.slug}`}>
                            {s.title}
                        </Link>
                    ))}
                </div>

                {/* Company */}
                <div className="footer-nav-col">
                    <b>Company</b>
                    <Link href="/about">About Us</Link>
                    <Link href="/team">Our Team</Link>
                    <Link href="/process">Our Process</Link>
                    <Link href="/work">Work</Link>
                    <Link href="/products">Products</Link>
                    <Link href="/blog">Blog</Link>
                    <Link href="/careers">Careers</Link>
                </div>

                {/* Contact */}
                <div className="footer-contact-col">
                    <b>Contact</b>
                    <a
                        className="footer-connect-link"
                        href={phoneHref(settings.phone)}
                    >
                        <Phone size={14} /> {settings.phone}
                    </a>
                    <a
                        className="footer-connect-link"
                        href={whatsappHref(settings.whatsapp)}
                        target="_blank"
                        rel="noreferrer"
                    >
                        <MessageCircle size={14} /> WhatsApp
                    </a>
                    <a
                        className="footer-connect-link"
                        href={`mailto:${settings.email}`}
                    >
                        <Mail size={14} /> {settings.email}
                    </a>
                    <Link href="/start-project" className="footer-cta-link">
                        Start a project <ArrowUpRight size={14} />
                    </Link>
                    <div className="footer-social-row">
                        <a
                            href={settings.linkedin}
                            target="_blank"
                            rel="noreferrer"
                            aria-label="LinkedIn"
                        >
                            <Linkedin size={16} />
                        </a>
                        <a
                            href={settings.instagram}
                            target="_blank"
                            rel="noreferrer"
                            aria-label="Instagram"
                        >
                            <Instagram size={16} />
                        </a>
                        <a
                            href={settings.facebook}
                            target="_blank"
                            rel="noreferrer"
                            aria-label="Facebook"
                        >
                            <Facebook size={16} />
                        </a>
                        <a
                            href={settings.x}
                            target="_blank"
                            rel="noreferrer"
                            aria-label="X (Twitter)"
                        >
                            <Twitter size={16} />
                        </a>
                        <a
                            href={settings.youtube}
                            target="_blank"
                            rel="noreferrer"
                            aria-label="YouTube"
                        >
                            <Youtube size={16} />
                        </a>
                        <a
                            href={settings.tiktok}
                            target="_blank"
                            rel="noreferrer"
                            aria-label="TikTok"
                        >
                            <Music2 size={16} />
                        </a>
                    </div>
                    <div className="footer-verification-badge">
                        <a
                            href="https://techbehemoths.com/company/ceasiun"
                            target="_blank"
                            rel="noopener"
                            data-techbehemoths-verification
                        >
                            <img
                                src="https://cdn.techbehemoths.com/public/static/validation/tb-verified-logo.svg"
                                alt="TechBehemoths Verification"
                            />
                        </a>
                    </div>
                </div>
            </div>

            <div className="shell footer-bottom">
                <span>
                    © {new Date().getFullYear()} {settings.siteName}. All rights
                    reserved.
                </span>
                <div className="footer-legal-links">
                    <Link href="/privacy-policy">Privacy</Link>
                    <Link href="/terms-and-conditions">Terms</Link>
                    <Link href="/disclaimer">Disclaimer</Link>
                </div>
            </div>
        </footer>
    );
}

export function Layout({ children }: { children: ReactNode }) {
    const pathname = usePathname();
    return (
        <>
            <Header />
            <main key={pathname} className="route-view">
                {children}
            </main>
            <Footer />
        </>
    );
}

export function PageIntro({
    eyebrow,
    title,
    copy,
}: {
    eyebrow: string;
    title: string;
    copy: string;
}) {
    return (
        <section className="page-intro grid-bg">
            <div className="shell">
                <p className="eyebrow">{eyebrow}</p>
                <h1>{title}</h1>
                <p className="lede">{copy}</p>
            </div>
        </section>
    );
}

export function SectionHead({
    eyebrow,
    title,
    copy,
}: {
    eyebrow: string;
    title: string;
    copy?: string;
}) {
    return (
        <div className="section-head">
            <p className="eyebrow">{eyebrow}</p>
            <h2>{title}</h2>
            {copy && <p>{copy}</p>}
        </div>
    );
}

export function CTA() {
    const cta = ctaContent;

    return (
        <section style={{ margin: "30px 0px 0px 0px" }} className="cta-band">
            <div className="shell">
                <p className="eyebrow">{cta.eyebrow}</p>
                <h2>{cta.title}</h2>
                <Button asChild size="lg">
                    <Link href="/start-project">
                        {cta.button} <ArrowUpRight />
                    </Link>
                </Button>
            </div>
        </section>
    );
}

export const meta = (title: string, description: string) => ({
    meta: [
        { title: `${title} - Ceasiun` },
        { name: "description", content: description },
        { property: "og:title", content: `${title} - Ceasiun` },
        { property: "og:description", content: description },
        { property: "og:type", content: "website" },
        { name: "twitter:card", content: "summary_large_image" },
    ],
});
