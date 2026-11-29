"use client";

import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import { TestimonialGlobe } from "@/components/ui/testimonial-globe";
import { CEASIUN_GLOBE_REVIEWS, TESTIMONIAL_GLOBE_REVIEWS } from "@/data/globe-testimonials";

export { TESTIMONIAL_GLOBE_REVIEWS };

export default function TestimonialGlobeDemo({ autoplay = true }: { autoplay?: boolean }) {
  return (
    <div data-globe-demo className="flex min-h-svh w-full items-center justify-center bg-background text-foreground py-10">
      <TestimonialGlobe
        items={CEASIUN_GLOBE_REVIEWS}
        eyebrow="Our clients' testimonials"
        heading="What our clients say?"
        caption="Verified client reviews from growing businesses, SaaS brands, and technology groups worldwide."
        autoplay={autoplay}
        interval={3500}
        action={
          <Link
            href="/start-project"
            className="inline-flex h-9 items-center gap-1.5 rounded-full bg-[#00e5bf] px-4 text-xs font-semibold uppercase tracking-wider text-[#0a0e14] transition-all hover:bg-[#00e5bf]/90 hover:shadow-[0_0_16px_rgba(0,229,191,0.4)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#00e5bf]"
          >
            Start a project
            <ArrowUpRight className="size-3.5" />
          </Link>
        }
      />
    </div>
  );
}

