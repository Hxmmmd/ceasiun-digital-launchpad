import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import { CTA, Layout, PageIntro } from "@/components/site";
import { samples } from "@/data/site-data";
import { ServiceExplorer } from "@/components/page-components/ServiceExplorer";

const servicesPageContent = {
  eyebrow: "Services",
  title: "Capability without fragmentation.",
  copy: "Ten specialist practices, connected around the outcomes your business needs.",
};

export default function ServicesPage() {
  return (
    <Layout>
      <PageIntro
        eyebrow={servicesPageContent.eyebrow}
        title={servicesPageContent.title}
        copy={servicesPageContent.copy}
      />

      <section className="section shell">
        <ServiceExplorer />
      </section>

      <section className="section shell">
        <p className="eyebrow">Related work</p>
        <h2>See it in practice</h2>
        <div className="mini-grid" style={{ marginTop: "2rem" }}>
          {samples.map((sample) => (
            <Link key={sample.slug} href={`/work/${sample.slug}`}>
              <span>{sample.category}</span>
              <h3>{sample.title}</h3>
              <span className="mini-arrow">View case study <ArrowUpRight size={13} aria-hidden="true" /></span>
            </Link>
          ))}
        </div>
      </section>

      <CTA />
    </Layout>
  );
}
