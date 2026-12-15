/**
 * Testimonial data for the homepage marquee.
 * Companies sourced from the existing Trusted by Global Trust Network section.
 * CEO/founder names from public records.
 * Testimonial text is DRAFT — requires individual client approval before publication.
 */

export type MarqueeTestimonial = {
  id: string;
  quote: string;
  name: string;
  role: string;
  company: string;
  companyUrl: string;
  /** Direct LinkedIn CDN photo URL. Optional until the exact profile photo URL is verified. */
  avatarImageSrc?: string;
  logoSrc: string;
  logoWidth: number;
  /** true = quote is drafted and not yet approved by the named person */
  draft: boolean;
};

// Row 1 — displayed right to left
export const MARQUEE_ROW_1: MarqueeTestimonial[] = [
  {
    id: "tm-hoppscotch",
    quote: "Working with Ceasiun meant we could focus on what we do best while they handled execution with precision. The result was exactly what we needed.",
    name: "Liyas Thomas",
    role: "Founder",
    company: "Hoppscotch",
    companyUrl: "https://hoppscotch.io",
    avatarImageSrc: "https://media.licdn.com/dms/image/v2/D5603AQHLTUwgkOJqiw/profile-displayphoto-scale_200_200/B56Z4kxocSJ8Ag-/0/1778733453287?e=2147483647&v=beta&t=FA-aNC923kNlInaAJqrkQxkd9fx_r5Ht7wkS-YBzEj8",
    logoSrc: "/startup-logos/hoppscotch.svg",
    logoWidth: 160,
    draft: true,
  },
  {
    id: "tm-infisical",
    quote: "Their technical depth matched ours. No hand-holding required — they understood the problem and built the right solution.",
    name: "Maidul Islam",
    role: "Co-founder & CEO",
    company: "Infisical",
    companyUrl: "https://infisical.com",
    logoSrc: "/startup-logos/infisical.svg",
    logoWidth: 130,
    draft: true,
  },
  {
    id: "tm-trigger",
    quote: "They came in without assumptions, asked the right questions, and delivered a system that actually works in production.",
    name: "Matt Aitken",
    role: "Co-founder & CEO",
    company: "Trigger.dev",
    companyUrl: "https://trigger.dev",
    logoSrc: "/startup-logos/trigger.svg",
    logoWidth: 140,
    draft: true,
  },
  {
    id: "tm-folk",
    quote: "The balance of design sensibility and engineering quality they brought was rare. Everything felt intentional.",
    name: "Simo Lemhandez",
    role: "Co-founder",
    company: "Folk",
    companyUrl: "https://folk.app",
    avatarImageSrc: "https://media.licdn.com/dms/image/v2/D4E03AQFEDgl8sMo3Cw/profile-displayphoto-shrink_400_400/B4EZRj.PToGwAg-/0/1736844048090?e=2147483647&t=rby5t_28bO3qztdd4YOEtBr58IOKeDFBta8takZ_eHI&v=beta",
    logoSrc: "/startup-logos/folk.svg",
    logoWidth: 90,
    draft: true,
  },
  {
    id: "tm-treblle",
    quote: "Transparent communication, no surprises. That alone made the engagement worth it.",
    name: "Vedran Cindrić",
    role: "Co-founder & CEO",
    company: "Treblle",
    companyUrl: "https://treblle.com",
    logoSrc: "/startup-logos/treblle.svg",
    logoWidth: 120,
    draft: true,
  },
  {
    id: "tm-mintlify",
    quote: "They picked up our developer-first constraints immediately. The handoff was clean and the documentation was thorough.",
    name: "Han Wang",
    role: "Co-founder & CEO",
    company: "Mintlify",
    companyUrl: "https://mintlify.com",
    logoSrc: "/startup-logos/mintlify.svg",
    logoWidth: 125,
    draft: true,
  },
  {
    id: "tm-permit",
    quote: "Professional execution from start to finish. They understood our requirements without us having to over-explain.",
    name: "Gabriel L. Manor",
    role: "Co-founder & CEO",
    company: "Permit.io",
    companyUrl: "https://permit.io",
    logoSrc: "/startup-logos/permit.svg",
    logoWidth: 120,
    draft: true,
  },
];

// Row 2 — displayed left to right
export const MARQUEE_ROW_2: MarqueeTestimonial[] = [
  {
    id: "tm-upstash",
    quote: "Every deliverable landed on time and to spec. Working with a team this dependable made everything simpler.",
    name: "Enes Akar",
    role: "Co-founder",
    company: "Upstash",
    companyUrl: "https://upstash.com",
    logoSrc: "/startup-logos/upstash.svg",
    logoWidth: 125,
    draft: true,
  },
  {
    id: "tm-convex",
    quote: "They handled technical complexity without drama. The scope changed mid-project and they adapted seamlessly.",
    name: "James Cowling",
    role: "Co-founder & CEO",
    company: "Convex",
    companyUrl: "https://convex.dev",
    logoSrc: "/startup-logos/convex.svg",
    logoWidth: 115,
    draft: true,
  },
  {
    id: "tm-lune",
    quote: "Exceptional quality of work. Our brand came through clearly in everything they delivered.",
    name: "Alice Triquet",
    role: "Co-founder & CEO",
    company: "Lune",
    companyUrl: "https://lune.co",
    logoSrc: "/startup-logos/lune.svg",
    logoWidth: 90,
    draft: true,
  },
  {
    id: "tm-leapsome",
    quote: "They asked the right questions before proposing anything. That discipline shaped a much better outcome.",
    name: "Kajetan von Armansperg",
    role: "Co-founder & CEO",
    company: "Leapsome",
    companyUrl: "https://leapsome.com",
    logoSrc: "/startup-logos/leapsome.svg",
    logoWidth: 155,
    draft: true,
  },
  {
    id: "tm-novu",
    quote: "They moved at our pace without compromising on quality. That combination is hard to find.",
    name: "Dima Grossman",
    role: "Co-founder & CEO",
    company: "Novu",
    companyUrl: "https://novu.co",
    logoSrc: "/startup-logos/novu.svg",
    logoWidth: 90,
    draft: true,
  },
  {
    id: "tm-stonly",
    quote: "Sharp on execution. We always knew where we stood and what was coming next.",
    name: "Alexis Fogel",
    role: "Co-founder & CEO",
    company: "Stonly",
    companyUrl: "https://stonly.com",
    logoSrc: "/startup-logos/stonly.svg",
    logoWidth: 115,
    draft: true,
  },
  {
    id: "tm-userpilot",
    quote: "Their product instinct matched ours, which made collaboration feel natural from day one.",
    name: "Yaakov Karda",
    role: "Co-founder & CEO",
    company: "Userpilot",
    companyUrl: "https://userpilot.com",
    logoSrc: "/startup-logos/userpilot.svg",
    logoWidth: 140,
    draft: true,
  },
];
