import type { Metadata } from "next";
import Link from "next/link";
import { ArrowLeft, CheckCircle2, Sparkles, Check } from "lucide-react";
import { Layout, CTA } from "@/components/site";
import { Button } from "@/components/ui/button";

export const metadata: Metadata = {
  title: "iOS App Development — Ceasiun",
  description:
    "End-to-end iOS app development for iPhone and iPad by Ceasiun. From design and development to App Store launch using React Native.",
    alternates: { canonical: "/services/app-development/ios-app-development" },
};


const capabilities = [
  {
    num: "01",
    title: "App Concept & Discovery",
    desc: "We define your app's core user flows, feature scope, and technical requirements before a single line of code is written.",
  },
  {
    num: "02",
    title: "iOS UI/UX Design",
    desc: "Pixel-precise interface design for iPhone and iPad that follows Apple's Human Interface Guidelines and your brand identity.",
  },
  {
    num: "03",
    title: "React Native Development",
    desc: "Full application build using React Native — delivering native iOS performance with a clean, maintainable JavaScript/TypeScript codebase.",
  },
  {
    num: "04",
    title: "Backend & API Integration",
    desc: "Connect your app to REST APIs, databases, authentication systems, payment gateways, and third-party services.",
  },
  {
    num: "05",
    title: "Testing & QA",
    desc: "Comprehensive device testing across iPhone and iPad form factors before submission to ensure a stable, crash-free release.",
  },
  {
    num: "06",
    title: "App Store Launch",
    desc: "Full App Store Connect setup, metadata preparation, screenshot creation, review submission, and launch coordination.",
  },
];

const highlights = [
  "End-to-end ownership from design through App Store submission",
  "React Native for fast delivery without sacrificing native iOS quality",
  "Integration with iOS-native features: Face ID, Push Notifications, Camera, Maps",
  "Transparent milestone-based delivery with continuous QA",
];

const deliverables = [
  "Complete iOS app — design files, source code, and compiled .ipa build",
  "App Store Connect account setup and listing assets",
  "API and backend integration documentation",
  "Post-launch monitoring and QA review period",
];

export default function iOSAppDevelopmentPage() {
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
                <path d="M9 7h6" />
              </svg>
            </div>
            <p className="eyebrow">Ceasiun Practice Area</p>
            <h1>iOS App Development</h1>
            <p className="lede">
              From concept and UI design to React Native development and App Store submission — Ceasiun delivers complete iOS applications for iPhone and iPad that are fast, polished, and built to last.
            </p>
            <div className="service-hero-actions">
              <Button asChild size="lg">
                <Link href="/start-project">Start Your App Project</Link>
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
          <h2>Design-first. Performance-driven. App Store-ready.</h2>
          <p>
            A great iOS app requires more than functional code. We work through the full lifecycle — from defining user flows to passing App Store review — so you get a product that your users will actually enjoy using.
          </p>
        </div>
        <div className="service-story-panel">
          <p className="eyebrow">What changes after delivery</p>
          <ul>
            <li><CheckCircle2 /> A live iOS app available on the App Store, ready for real users.</li>
            <li><CheckCircle2 /> A React Native codebase with full documentation that your team can maintain.</li>
            <li><CheckCircle2 /> All integrations — APIs, authentication, notifications — tested and stable from day one.</li>
          </ul>
          <p className="service-fit">
            <strong>Good fit:</strong> Best for founders building their first mobile product, businesses adding an iOS channel to an existing service, or teams with an idea that needs professional execution from scratch.
          </p>
        </div>
      </section>

      {/* Capabilities */}
      <section id="capabilities" className="section shell">
        <div className="section-head">
          <p className="eyebrow">Capabilities &amp; Offerings</p>
          <h2>What our iOS App Development service covers.</h2>
          <p>A structured, full-lifecycle approach from first wireframe to App Store live.</p>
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
            <h2>The Ceasiun standard for iOS App Development.</h2>
            <p>We do not build generic apps. Every application is engineered for the specific audience, platform, and business goal it serves.</p>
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
          <p>Milestone-based delivery with continuous feedback so you always know what is being built next.</p>
        </div>
        <div className="case-flow">
          <section>
            <span>01</span>
            <h2>Discovery &amp; Scoping</h2>
            <p>Define user flows, features, technical constraints, and App Store requirements before development begins.</p>
          </section>
          <section>
            <span>02</span>
            <h2>UI/UX Design</h2>
            <p>Wireframes, high-fidelity mockups, and design system built to Apple's Human Interface Guidelines and your brand.</p>
          </section>
          <section>
            <span>03</span>
            <h2>Development &amp; Integration</h2>
            <p>React Native build with API integrations, authentication, push notifications, and all core app functionality.</p>
          </section>
          <section>
            <span>04</span>
            <h2>QA, Submission &amp; Launch</h2>
            <p>Device testing, App Store submission, review management, and post-launch monitoring.</p>
          </section>
        </div>
      </section>

      {/* CTA */}
      <section className="section shell">
        <div className="section-head">
          <p className="eyebrow">Get Started</p>
          <h2>Ready to build your iOS app?</h2>
          <p>Share your idea and we will put together a detailed iOS app development proposal tailored to your goals.</p>
        </div>
        <div className="service-hero-actions" style={{ justifyContent: "center" }}>
          <Button asChild size="lg">
            <Link href="/start-project">Discuss Your iOS App</Link>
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
