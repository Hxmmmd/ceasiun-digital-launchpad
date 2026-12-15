import type { Metadata } from "next";
import { CTA, Layout, PageIntro, meta } from "@/components/site";

export const metadata: Metadata = {
  title: "Our Process — Ceasiun",
  description: "Ceasiun's eight-step delivery process — from initial discussion through to post-launch support. Clear milestones, no surprises.",
    alternates: { canonical: "/process" },
};


const processContent = {
  eyebrow: "How We Work",
  title: "From understanding your requirements to delivering results.",
  copy: "We follow a structured process across every engagement — beginning with a clear understanding of your business and objectives, then recommending the right approach, executing across the relevant disciplines, and supporting what we deliver.",
  steps: [
    {
      title: "Discussion",
      description: "We start by understanding your business, your situation, and what you are trying to achieve — before recommending anything.",
    },
    {
      title: "Discovery",
      description: "We examine the business context, user needs, technical environment, and any constraints that should shape the solution.",
    },
    {
      title: "Planning",
      description: "We define the approach, deliverables, timeline, milestones, and responsibilities — so both sides know exactly what is happening and when.",
    },
    {
      title: "Contract",
      description: "We confirm the agreed scope, payment structure, milestones, and terms in writing — giving both parties a clear and committed starting point.",
    },
    {
      title: "Execute",
      description: "We deliver the work — whether that is design, development, marketing execution, creative production, or any combination of disciplines agreed in the plan.",
    },
    {
      title: "Review",
      description: "You review deliverables, provide feedback, and we address any changes within the agreed scope — ensuring the outcome matches the brief.",
    },
    {
      title: "Delivery",
      description: "We complete final quality checks, hand over all assets and access credentials, and ensure everything is ready for use.",
    },
    {
      title: "Support",
      description: "Where included in the engagement, we continue to support, monitor, and improve what has been delivered — keeping it performing over time.",
    },
  ],
  engagementTitle: "Two ways to work with us.",
  projectLabel: "Project-Based",
  projectCopy: "Discovery → Proposal → Contract → Execution → Review → Delivery",
  projectDesc: "A defined scope with a clear outcome. Suited for websites, applications, brand identities, software builds, or campaigns with a fixed brief and end state.",
  retainerLabel: "Monthly Retainer",
  retainerCopy: "Discovery → Proposal → Contract → Onboard → Execute → Report → Renew",
  retainerDesc: "Ongoing execution and support. Suited for businesses that need a reliable partner month-to-month — for marketing, managed technology, social media, or continuous development.",
  payment:
    "Payment: 30% advance required to initiate work, followed by milestone-based payments. We accept Easypaisa, JazzCash, bank transfer, Payoneer, Mastercard, and Visa.",
};

export default function ProcessPage() {
  const process = processContent;

  return (
    <Layout>
      <PageIntro eyebrow={process.eyebrow} title={process.title} copy={process.copy} />

      <section className="section shell timeline">
        {process.steps.map((step, index) => (
          <article key={`${step.title}-${index}`}>
            <span>{String(index + 1).padStart(2, "0")}</span>
            <h2>{step.title}</h2>
            <p>{step.description}</p>
          </article>
        ))}
      </section>

      <section className="contrast section">
        <div className="shell">
          <h2>{process.engagementTitle}</h2>
          <div className="engagement-grid">
            <article>
              <span>{process.projectLabel}</span>
              <p style={{ marginBottom: "0.75rem" }}>{process.projectCopy}</p>
              <p style={{ fontSize: "0.9rem", opacity: 0.8 }}>{process.projectDesc}</p>
            </article>

            <article>
              <span>{process.retainerLabel}</span>
              <p style={{ marginBottom: "0.75rem" }}>{process.retainerCopy}</p>
              <p style={{ fontSize: "0.9rem", opacity: 0.8 }}>{process.retainerDesc}</p>
            </article>
          </div>

          <p className="payment">{process.payment}</p>
        </div>
      </section>

      <CTA />
    </Layout>
  );
}

export { meta };
