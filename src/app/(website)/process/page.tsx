import type { Metadata } from "next";
import { CTA, Layout, PageIntro, meta } from "@/components/site";

export const metadata: Metadata = {
  title: "Our Process — Ceasiun",
  description: "Ceasiun's eight-step delivery process — from initial discussion through to post-launch support. Clear milestones, no surprises.",
};

const processContent = {
  eyebrow: "Delivery Process",
  title: "Clarity at every stage.",
  copy: "A disciplined eight-step method keeps strategy, craft, and execution moving seamlessly in the same direction.",
  steps: [
    {
      title: "Discussion",
      description: "Clarifying business goals, project requirements, expectations, scope, and key challenges.",
    },
    {
      title: "Discovery",
      description: "Understand the business, user needs, technical constraints, and strategic opportunities.",
    },
    {
      title: "Planning",
      description: "Define clear priorities, target outcomes, project milestones, and team responsibilities.",
    },
    {
      title: "Contract",
      description: "Confirming responsibilities, project terms, milestones, payment structure, and contractual commitments.",
    },
    {
      title: "Execute",
      description: "Transforming the approved plan into design, development, implementation, and measurable deliverables.",
    },
    {
      title: "Review",
      description: "Validating the work, addressing feedback, resolving issues, and refining the final outcome.",
    },
    {
      title: "Delivery",
      description: "Completing final checks, preparing handover, and delivering the approved solution and project assets.",
    },
    {
      title: "Support",
      description: "Maintaining the delivered solution, resolving post-launch issues, and supporting ongoing improvements.",
    },
  ],
  engagementTitle: "Two engagement models built for flexibility.",
  projectLabel: "Project-Based",
  projectCopy: "Discovery → Proposal → Contract → Execution → Review → Delivery",
  projectDesc: "Fixed scope, fixed budget. Suited for well-defined builds: websites, apps, identity systems, or marketing campaigns with a clear end state.",
  retainerLabel: "Monthly Retainer",
  retainerCopy: "Discovery → Proposal → Contract → Onboard → Execute → Report → Renew",
  retainerDesc: "Ongoing capacity. Suited for businesses that need a reliable technical or marketing partner month-to-month — DevOps, managed marketing, or continuous product development.",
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
