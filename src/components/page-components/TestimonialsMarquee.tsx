"use client";

import Image from "next/image";
import { useState } from "react";
import { MARQUEE_ROW_1, MARQUEE_ROW_2, type MarqueeTestimonial } from "@/data/marquee-testimonials";
import { RotatingBrandTile } from "@/components/page-components/RotatingBrandTile";

const TESTIMONIAL_HEADING_WORDS = ["growth.", "change.", "innovation.", "impact."];
const MARQUEE_ITEMS = [...MARQUEE_ROW_1, ...MARQUEE_ROW_2];

/** Deterministic pastel-ish hue from a name string for the initials avatar */
function nameHue(name: string): number {
  let h = 0;
  for (let i = 0; i < name.length; i++) h = (h * 31 + name.charCodeAt(i)) & 0xffff;
  return h % 360;
}

function InitialsAvatar({ name, imageSrc }: { name: string; imageSrc?: string }) {
  const [imageFailed, setImageFailed] = useState(false);
  const initials = name
    .split(" ")
    .slice(0, 2)
    .map((w) => w[0])
    .join("")
    .toUpperCase();
  const hue = nameHue(name);
  return imageSrc && !imageFailed ? (
    <img
      className="tm-avatar"
      src={imageSrc}
      style={{ objectFit: "cover" }}
      alt=""
      aria-hidden="true"
      referrerPolicy="no-referrer"
      onError={() => setImageFailed(true)}
    />
  ) : (
    <span
      className="tm-avatar"
      style={{ background: `hsl(${hue} 40% 22%)`, color: `hsl(${hue} 60% 72%)` }}
      aria-hidden="true"
    >
      {initials}
    </span>
  );
}

function TestimonialCard({ item }: { item: MarqueeTestimonial }) {
  return (
    <article className="tm-card" aria-label={`Testimonial from ${item.name}, ${item.role} at ${item.company}`}>
      <span className="tm-quote-mark" aria-hidden="true">&ldquo;</span>
      <p className="tm-quote">{item.quote}</p>
      <footer className="tm-card-footer">
        <div className="tm-person">
          <InitialsAvatar name={item.name} imageSrc={item.avatarImageSrc} />
          <div className="tm-person-info">
            <span className="tm-name">{item.name}</span>
            <span className="tm-role">{item.role}</span>
          </div>
        </div>
        <div className="tm-company-logo-wrap" aria-label={item.company}>
          <Image
            src={item.logoSrc}
            alt={item.company}
            width={item.logoWidth}
            height={28}
            className="tm-company-logo"
            unoptimized
          />
        </div>
      </footer>
    </article>
  );
}

function MarqueeRow({ items, dir }: { items: MarqueeTestimonial[]; dir: "ltr" | "rtl" }) {
  const doubled = [...items, ...items];
  return (
    <div className={`tm-track tm-track--${dir}`} aria-hidden="true">
      {doubled.map((item, i) => (
        <TestimonialCard key={`${item.id}-${i}`} item={item} />
      ))}
    </div>
  );
}

export function TestimonialsMarquee() {
  return (
    <section id="testimonials" className="new-section tm-section">
      <div className="shell">
        <div className="section-intro tm-intro">
          <p className="eyebrow">Client Testimonials</p>
          <h2>Trusted by teams driving <RotatingBrandTile words={TESTIMONIAL_HEADING_WORDS} /></h2>
          <p>Perspectives from founders and operators across the companies in our network.</p>
        </div>
      </div>
      <div className="tm-marquee-wrap">
        <MarqueeRow items={MARQUEE_ITEMS} dir="ltr" />
      </div>
    </section>
  );
}

export default TestimonialsMarquee;
