import type { Metadata } from "next";
import Link from "next/link";
import { ArrowLeft, CheckCircle2, Sparkles, Check } from "lucide-react";
import { Layout, CTA } from "@/components/site";
import { Button } from "@/components/ui/button";

export const metadata: Metadata = {
  title: "Shopify & E-commerce Development — Ceasiun",
  description:
    "Shopify, WooCommerce, and custom e-commerce development by Ceasiun. Online stores built for performance, conversions, and long-term growth.",
    alternates: { canonical: "/services/web-development/shopify-ecommerce-development" },
};


const capabilities = [
  {
    num: "01",
    title: "Store Architecture & Planning",
    desc: "Define the right platform, catalog structure, payment flow, and technical requirements before development begins.",
  },
  {
    num: "02",
    title: "Custom Shopify Theme Development",
    desc: "Branded Shopify storefronts with custom theme sections, mobile-first layouts, and performance optimization — without sacrificing platform reliability.",
  },
  {
    num: "03",
    title: "WooCommerce Development",
    desc: "Flexible WooCommerce stores on WordPress with custom product layouts, checkout flows, and payment gateway integrations.",
  },
  {
    num: "04",
    title: "Payment & Shipping Integration",
    desc: "Connect Stripe, JazzCash, Easypaisa, PayPal, and local/international shipping providers to your checkout workflow.",
  },
  {
    num: "05",
    title: "Conversion Optimization",
    desc: "Checkout streamlining, abandoned cart recovery, upsell flows, and product page improvements that increase purchase rates.",
  },
  {
    num: "06",
    title: "Analytics & Tracking Setup",
    desc: "Google Analytics, Meta Pixel, and conversion event tracking configured so you can measure what matters from day one.",
  },
];

const highlights = [
  "Platform-appropriate build — Shopify for reliability, WooCommerce for flexibility, custom MERN for scale",
  "Mobile-first purchase paths that perform on every screen",
  "Full payment gateway support: local (JazzCash, Easypaisa) and international (Stripe, PayPal)",
  "Post-launch conversion monitoring and iterative improvements",
];

const deliverables = [
  "Fully configured online store ready for live orders",
  "Payment and shipping integrations tested end-to-end",
  "Mobile-responsive design across all product and checkout pages",
  "Analytics and conversion tracking setup",
];

export default function ShopifyEcommerceDevPage() {
  return (
    <Layout>
      {/* Hero */}
      <section className="service-detail-hero">
        <div className="shell" style={{ position: "relative", zIndex: 1, height: "100%" }}>
          <div className="service-detail-nav">
            <Link href="/services/web-development" className="back-link">
              <ArrowLeft /> Website Development
            </Link>
          </div>
          <div className="service-hero-main">
            <div className="service-icon-wrapper">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.5} strokeLinecap="round" strokeLinejoin="round" width={36} height={36}>
                <path d="M6 2 3 6v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V6l-3-4z" />
                <line x1="3" y1="6" x2="21" y2="6" />
                <path d="M16 10a4 4 0 0 1-8 0" />
              </svg>
            </div>
            <p className="eyebrow">Ceasiun Practice Area</p>
            <h1>E-commerce Development</h1>
            <p className="lede">
              Shopify, WooCommerce, and custom e-commerce platforms built for performance and conversions. From catalog setup and checkout design through to payment gateways and launch — Ceasiun handles the full commercial build.
            </p>
            <div className="service-hero-actions">
              <Button asChild size="lg">
                <Link href="/start-project">Start Your Store Project</Link>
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
          <h2>Platform-fit first. Conversion-focused from the start.</h2>
          <p>
            The right e-commerce platform depends on your catalog, your team&apos;s technical comfort, and your growth plan. We evaluate those constraints before recommending Shopify, WooCommerce, or a custom build — then execute the full commercial setup.
          </p>
        </div>
        <div className="service-story-panel">
          <p className="eyebrow">What changes after delivery</p>
          <ul>
            <li><CheckCircle2 /> A live store your team can manage — products, orders, and content without developer dependency.</li>
            <li><CheckCircle2 /> A tested checkout with real payment gateways, working from day one.</li>
            <li><CheckCircle2 /> A mobile-first experience that reduces friction at every step of the purchase path.</li>
          </ul>
          <p className="service-fit">
            <strong>Good fit:</strong> Retailers launching their first online store, businesses migrating from an underperforming platform, or brands that need a custom commerce experience their existing platform cannot support.
          </p>
        </div>
      </section>

      {/* Capabilities */}
      <section id="capabilities" className="section shell">
        <div className="section-head">
          <p className="eyebrow">Capabilities &amp; Offerings</p>
          <h2>What our E-commerce Development service covers.</h2>
          <p>End-to-end commerce builds across Shopify, WooCommerce, and custom platforms.</p>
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
            <h2>The Ceasiun standard for E-commerce Development.</h2>
            <p>We build stores that convert — not just stores that look good in a preview.</p>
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
          <p>A fully operational store with every integration tested before handoff.</p>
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
          <p>Milestone-based delivery so you always know what ships next.</p>
        </div>
        <div className="case-flow">
          <section>
            <span>01</span>
            <h2>Platform &amp; Scope</h2>
            <p>Define platform, catalog structure, payment requirements, and delivery timeline before a line of code is written.</p>
          </section>
          <section>
            <span>02</span>
            <h2>Design &amp; UX</h2>
            <p>Storefront design, product page layouts, cart, and checkout — built mobile-first with your brand identity.</p>
          </section>
          <section>
            <span>03</span>
            <h2>Build &amp; Integrate</h2>
            <p>Store development, payment gateway setup, shipping configuration, and third-party integrations.</p>
          </section>
          <section>
            <span>04</span>
            <h2>QA &amp; Launch</h2>
            <p>End-to-end order flow testing, mobile QA, analytics verification, and go-live coordination.</p>
          </section>
        </div>
      </section>

      {/* CTA */}
      <section className="section shell">
        <div className="section-head">
          <p className="eyebrow">Get Started</p>
          <h2>Ready to build your online store?</h2>
          <p>Share your product, platform preferences, and launch timeline — we will put together a detailed e-commerce proposal.</p>
        </div>
        <div className="service-hero-actions" style={{ justifyContent: "center" }}>
          <Button asChild size="lg">
            <Link href="/start-project">Discuss Your Store</Link>
          </Button>
          <Button asChild variant="outline" size="lg">
            <Link href="/services/web-development">Back to Web Development</Link>
          </Button>
        </div>
      </section>

      <CTA />
    </Layout>
  );
}
