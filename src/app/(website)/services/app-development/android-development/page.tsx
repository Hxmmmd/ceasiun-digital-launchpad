import type { Metadata } from "next";
import Link from "next/link";
import { ArrowLeft, CheckCircle2, Sparkles, Check } from "lucide-react";
import { Layout, CTA } from "@/components/site";
import { Button } from "@/components/ui/button";

export const metadata: Metadata = {
  title: "Android Development — Ceasiun",
  description:
    "Professional Android development by Ceasiun. We build high-performance Android applications for smartphones and tablets using React Native with Google Play deployment support.",
    alternates: { canonical: "/services/app-development/android-development" },
};


const capabilities = [
  {
    num: "01",
    title: "Android Smartphone Apps",
    desc: "High-performance Android applications optimized across the full range of Android smartphone form factors and OS versions.",
  },
  {
    num: "02",
    title: "Android Tablet Support",
    desc: "Responsive layouts and adaptive UI for Android tablets, maximizing the larger screen real estate available on tablet devices.",
  },
  {
    num: "03",
    title: "React Native Development",
    desc: "Cross-platform development using React Native for Android, delivering near-native performance with a clean, maintainable codebase.",
  },
  {
    num: "04",
    title: "Google Play Deployment",
    desc: "Complete Google Play Console setup, store listing, app signing, compliance review, and release management.",
  },
  {
    num: "05",
    title: "Android UI/UX Design",
    desc: "Material Design-informed interface design that feels natural to Android users while maintaining Ceasiun's premium brand standard.",
  },
  {
    num: "06",
    title: "Backend & API Integration",
    desc: "Connect your Android app to REST APIs, Firebase, databases, payment gateways, and third-party Android services.",
  },
];

const highlights = [
  "React Native for consistent Android performance across a fragmented device landscape",
  "Material Design-aligned UI that feels native to Android users",
  "Integration with Android-native features: Notifications, Camera, Location, Biometrics",
  "Full Google Play Console setup, app signing, and launch support",
];

const deliverables = [
  "Production-ready Android app (.apk / .aab build)",
  "Source code repository with full ownership",
  "Google Play Console setup and store listing assets",
  "Post-launch QA and performance review",
];

export default function AndroidDevelopmentPage() {
  return (
    <Layout>
      {/* Hero */}
      <section className="service-detail-hero">
        <div className="shell" style={{ position: "relative", zIndex: 1, height: "100%" }}>
          <div className="service-detail-nav">
            <Link href="/services/app-development" className="back-link">
              <ArrowLeft /> App Development
            </Link>
          </div>
          <div className="service-hero-main">
            <div className="service-icon-wrapper">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.5} strokeLinecap="round" strokeLinejoin="round" width={36} height={36}>
                <rect x="5" y="2" width="14" height="20" rx="2" ry="2" />
                <path d="M12 18h.01" />
                <path d="M8 6l4-4 4 4" />
              </svg>
            </div>
            <p className="eyebrow">Ceasiun Practice Area</p>
            <h1>Android Development</h1>
            <p className="lede">
              Ceasiun builds high-performance Android applications for smartphones and tablets using React Native — delivering Google Play-ready experiences with native-quality UI, clean architecture, and full backend integration.
            </p>
            <div className="service-hero-actions">
              <Button asChild size="lg">
                <Link href="/start-project">Start Your Android Project</Link>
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
          <h2>Performance and reliability across the Android ecosystem.</h2>
          <p>
            Android's device diversity requires careful engineering. We build React Native applications that perform consistently across Android smartphones and tablets — with thorough QA across OS versions and device configurations before every release.
          </p>
        </div>
        <div className="service-story-panel">
          <p className="eyebrow">What changes after delivery</p>
          <ul>
            <li><CheckCircle2 /> A live Android app on Google Play, available to your audience from day one.</li>
            <li><CheckCircle2 /> A React Native codebase tested across Android form factors and OS versions.</li>
            <li><CheckCircle2 /> API integrations, authentication, and notifications wired in and stable at launch.</li>
          </ul>
          <p className="service-fit">
            <strong>Good fit:</strong> Best for businesses launching their first Android product, teams extending an existing service to Android users, or founders who need a Google Play-ready application without a dedicated native Android team.
          </p>
        </div>
      </section>

      {/* Capabilities */}
      <section id="capabilities" className="section shell">
        <div className="section-head">
          <p className="eyebrow">Capabilities &amp; Offerings</p>
          <h2>Specialized Android development capabilities.</h2>
          <p>Everything your Android application needs from concept to Google Play launch.</p>
        </div>
        <div className="capabilities-grid">
          {capabilities.map((cap) => (
            <div key={cap.num} className="capability-card">
              <div className="capability-num">{cap.num}</div>
              <h3>{cap.title}</h3>
              <p>{cap.desc}</p>
              <div className="capability-check">
                <CheckCircle2 /> Included in Practice Scope
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Highlights */}
      <section className="section shell contrast-card-section">
        <div className="contrast-card">
          <div className="section-head">
            <p className="eyebrow">Why Ceasiun</p>
            <h2>The Ceasiun standard for Android Development.</h2>
            <p>We build Android apps that work reliably across the full range of Android devices — not just on a single reference model.</p>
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
          <p>Milestone-based delivery with continuous feedback and QA across Android devices.</p>
        </div>
        <div className="case-flow">
          <section>
            <span>01</span>
            <h2>Discovery &amp; Scoping</h2>
            <p>Define target Android OS versions, device categories, feature scope, and Google Play requirements upfront.</p>
          </section>
          <section>
            <span>02</span>
            <h2>UI/UX Design</h2>
            <p>Material Design-informed interface design tailored to Android conventions and your brand's visual language.</p>
          </section>
          <section>
            <span>03</span>
            <h2>Development &amp; Integration</h2>
            <p>React Native build with API integrations, Firebase or backend services, push notifications, and core Android functionality.</p>
          </section>
          <section>
            <span>04</span>
            <h2>QA, Play Store &amp; Launch</h2>
            <p>Multi-device testing, Google Play Console submission, review compliance, and post-launch monitoring.</p>
          </section>
        </div>
      </section>

      {/* CTA */}
      <section className="section shell">
        <div className="section-head">
          <p className="eyebrow">Get Started</p>
          <h2>Ready to build your Android app?</h2>
          <p>Share your project and we will prepare a detailed Android development proposal for your business goals.</p>
        </div>
        <div className="service-hero-actions" style={{ justifyContent: "center" }}>
          <Button asChild size="lg">
            <Link href="/start-project">Discuss Your Android App</Link>
          </Button>
          <Button asChild variant="outline" size="lg">
            <Link href="/services/app-development">Back to App Development</Link>
          </Button>
        </div>
      </section>

      <CTA />
    </Layout>
  );
}
