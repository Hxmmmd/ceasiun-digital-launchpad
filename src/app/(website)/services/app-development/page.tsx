import type { Metadata } from "next";
import Link from "next/link";
import { ArrowLeft, CheckCircle2, Sparkles, Check, ArrowUpRight } from "lucide-react";
import { Layout, CTA } from "@/components/site";
import { Button } from "@/components/ui/button";
import { Smartphone } from "lucide-react";

export const metadata: Metadata = {
  title: "App Development — Ceasiun",
  description:
    "iOS and Android mobile app development by Ceasiun. We build cross-platform apps using React Native for the App Store and Google Play.",
    alternates: { canonical: "/services/app-development" },
};


const subpages = [
  {
    href: "/services/app-development/ios-app-development",
    title: "iOS App Development",
    desc: "End-to-end iOS app delivery from UI design through App Store launch for iPhone and iPad.",
    num: "01",
  },
  {
    href: "/services/app-development/android-development",
    title: "Android Development",
    desc: "High-performance Android apps for smartphones and tablets with Google Play deployment.",
    num: "02",
  },
];

const highlights = [
  "Single React Native codebase for iOS and Android",
  "Native-quality performance and platform-specific UI",
  "Full-stack integration with APIs, databases, and cloud services",
  "App Store and Google Play deployment support",
];

const deliverables = [
  "Production-ready mobile application (iOS & Android)",
  "Source code and project repository",
  "App Store / Google Play submission assets",
  "Post-launch QA and performance review",
];

export default function AppDevelopmentPage() {
  return (
    <Layout>
      {/* Hero */}
      <section className="service-detail-hero">
        <div className="shell" style={{ position: "relative", zIndex: 1, height: "100%" }}>
          <div className="service-detail-nav">
            <Link href="/services" className="back-link">
              <ArrowLeft /> All Services
            </Link>
          </div>
          <div className="service-hero-main">
            <div className="service-icon-wrapper">
              <Smartphone className="hero-service-icon" />
            </div>
            <p className="eyebrow">Ceasiun Practice Area</p>
            <h1>App Development</h1>
            <p className="lede">
              Ceasiun builds high-performance cross-platform mobile applications using React Native — delivering native-quality iOS and Android experiences from a single codebase, faster time-to-market, and long-term maintainability.
            </p>
            <div className="service-hero-actions">
              <Button asChild size="lg">
                <Link href="/start-project">Discuss App Development</Link>
              </Button>
              <Button asChild variant="outline" size="lg">
                <a href="#capabilities">Explore Capabilities</a>
              </Button>
            </div>
          </div>
        </div>
      </section>

      {/* Approach */}
      <section className="section shell service-story-grid">
        <div className="section-head">
          <p className="eyebrow">The Approach</p>
          <h2>Built around the way your business actually works.</h2>
          <p>
            Mobile is where your audience lives. We build React Native applications that run natively on both iOS and Android — with clean architecture, tight performance, and a codebase your team can maintain and scale.
          </p>
        </div>
        <div className="service-story-panel">
          <p className="eyebrow">What changes after delivery</p>
          <ul>
            <li><CheckCircle2 /> A single React Native codebase that delivers native-quality apps on iOS and Android.</li>
            <li><CheckCircle2 /> Faster time-to-market compared to building separate native apps.</li>
            <li><CheckCircle2 /> API integrations, authentication, and cloud services wired in from the start.</li>
          </ul>
          <p className="service-fit">
            <strong>Good fit:</strong> Best for businesses launching their first mobile product, teams replacing an outdated app, or founders who need both App Store and Google Play presence without double the development cost.
          </p>
        </div>
      </section>

      {/* Sub-specialisations */}
      <section id="capabilities" className="section shell">
        <div className="section-head">
          <p className="eyebrow">Capabilities &amp; Offerings</p>
          <h2>Specialized capabilities within App Development.</h2>
          <p>Modular, high-performance mobile solutions tailored to your platform and business objectives.</p>
        </div>
        <div className="capabilities-grid">
          {subpages.map((sp) => (
            <Link key={sp.href} href={sp.href} className="capability-card">
              <div className="capability-num">{sp.num}</div>
              <h3>{sp.title}</h3>
              <p>{sp.desc}</p>
              <div className="capability-check">
                <CheckCircle2 /> Included in Practice Scope
              </div>
            </Link>
          ))}
        </div>
      </section>

      {/* Highlights */}
      <section className="section shell contrast-card-section">
        <div className="contrast-card">
          <div className="section-head">
            <p className="eyebrow">Why Ceasiun</p>
            <h2>The Ceasiun standard for App Development.</h2>
            <p>We do not build generic apps. Every application is engineered for measurable impact, reliability, and scale.</p>
          </div>
          <div className="highlights-grid">
            {highlights.map((h, i) => (
              <div key={i} className="highlight-item">
                <Sparkles className="highlight-icon" />
                <p>{h}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Deliverables */}
      <section className="section shell">
        <div className="section-head">
          <p className="eyebrow">What You Get</p>
          <h2>Tangible deliverables &amp; operational outputs.</h2>
          <p>Clear, structured handoffs with full asset ownership and technical documentation.</p>
        </div>
        <div className="deliverables-grid">
          {deliverables.map((d, i) => (
            <div key={i} className="deliverable-card">
              <Check className="deliverable-icon" />
              <h4>{d}</h4>
            </div>
          ))}
        </div>
      </section>

      {/* Process */}
      <section className="section shell">
        <div className="section-head">
          <p className="eyebrow">How We Deliver</p>
          <h2>Structured execution model.</h2>
          <p>From requirements discovery to App Store and Play Store launch, our milestone-based process ensures full alignment.</p>
        </div>
        <div className="case-flow">
          <section>
            <span>01</span>
            <h2>Discovery &amp; Requirements</h2>
            <p>Define app scope, target platforms, user flows, and technical constraints. Agree on clear milestone deliverables before development begins.</p>
          </section>
          <section>
            <span>02</span>
            <h2>UI/UX Design</h2>
            <p>Wireframes and high-fidelity designs built to Apple and Android platform conventions with your brand identity applied throughout.</p>
          </section>
          <section>
            <span>03</span>
            <h2>Development &amp; Integration</h2>
            <p>React Native build with API integrations, authentication, push notifications, and all core app functionality — with continuous QA.</p>
          </section>
          <section>
            <span>04</span>
            <h2>Store Submission &amp; Launch</h2>
            <p>App Store and Google Play submission, review management, release coordination, and post-launch performance monitoring.</p>
          </section>
        </div>
      </section>

      {/* Explore sub-specialisations */}
      <section className="section shell service-switcher-section">
        <div className="section-head">
          <p className="eyebrow">Explore Specialisations</p>
          <h2>Go deeper into a specific mobile platform.</h2>
        </div>
        <div className="switcher-grid">
          {subpages.map((sp) => (
            <Link key={sp.href} href={sp.href} className="switcher-card">
              <div className="switcher-card-head">
                <Smartphone />
              </div>
              <h3>{sp.title}</h3>
              <p>{sp.desc}</p>
            </Link>
          ))}
        </div>
      </section>

      <CTA />
    </Layout>
  );
}
