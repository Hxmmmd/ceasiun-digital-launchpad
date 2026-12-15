"use client";

import Image from "next/image";
import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";

type Startup = {
    name: string;
    src: string;
    url: string;
    domain: string;
    width: number;
};

const ROW_1: Startup[] = [
    { name: "Hoppscotch", src: "/startup-logos/hoppscotch-wm.svg", url: "https://hoppscotch.io",    domain: "hoppscotch.io",  width: 200 },
    { name: "Infisical",  src: "/startup-logos/infisical.svg",      url: "https://infisical.com",    domain: "infisical.com",  width: 150 },
    { name: "Trigger.dev",src: "/startup-logos/trigger.svg",        url: "https://trigger.dev",      domain: "trigger.dev",    width: 170 },
    { name: "Folk",       src: "/startup-logos/folk.svg",           url: "https://folk.app",         domain: "folk.app",       width: 90  },
    { name: "Treblle",    src: "/startup-logos/treblle.svg",        url: "https://treblle.com",      domain: "treblle.com",    width: 125 },
    { name: "Mintlify",   src: "/startup-logos/mintlify.svg",       url: "https://mintlify.com",     domain: "mintlify.com",   width: 135 },
    { name: "Permit.io",  src: "/startup-logos/permit.svg",         url: "https://permit.io",        domain: "permit.io",      width: 125 },
];

const ROW_2: Startup[] = [
    { name: "Upstash",    src: "/startup-logos/upstash.svg",        url: "https://upstash.com",      domain: "upstash.com",    width: 135 },
    { name: "Convex",     src: "/startup-logos/convex.svg",         url: "https://convex.dev",       domain: "convex.dev",     width: 120 },
    { name: "Lune",       src: "/startup-logos/lune.svg",           url: "https://lune.co",          domain: "lune.co",        width: 90  },
    { name: "Leapsome",   src: "/startup-logos/leapsome.svg",       url: "https://leapsome.com",     domain: "leapsome.com",   width: 170 },
    { name: "Resmo",      src: "/startup-logos/resmo.svg",          url: "https://resmo.com",        domain: "resmo.com",      width: 110 },
    { name: "Stonly",     src: "/startup-logos/stonly.svg",         url: "https://stonly.com",       domain: "stonly.com",     width: 120 },
];

const ROW_3: Startup[] = [
    { name: "Novu",       src: "/startup-logos/novu.svg",           url: "https://novu.co",          domain: "novu.co",        width: 90  },
    { name: "Zep",        src: "/startup-logos/getzep.svg",         url: "https://www.getzep.com",   domain: "getzep.com",     width: 80  },
    { name: "Lexion",     src: "/startup-logos/lexion.svg",         url: "https://lexion.ai",        domain: "lexion.ai",      width: 110 },
    { name: "Pachama",    src: "/startup-logos/pachama.svg",        url: "https://pachama.com",      domain: "pachama.com",    width: 135 },
    { name: "Windmill",   src: "/startup-logos/windmill.svg",       url: "https://windmill.dev",     domain: "windmill.dev",   width: 145 },
    { name: "Userpilot",  src: "/startup-logos/userpilot.svg",      url: "https://userpilot.com",    domain: "userpilot.com",  width: 155 },
    { name: "Puzzle.io",  src: "/startup-logos/puzzle.svg",         url: "https://puzzle.io",        domain: "puzzle.io",      width: 125 },
];

const ROTATING_WORDS = ["Enterprises", "Companies", "Startups"];

function RotatingWord() {
    const [idx, setIdx] = useState(0);
    useEffect(() => {
        const timer = setInterval(() => {
            setIdx((p) => (p + 1) % ROTATING_WORDS.length);
        }, 2600);
        return () => clearInterval(timer);
    }, []);
    return (
        <motion.span
            layout
            className="brand-tile"
            transition={{ layout: { duration: 0.38, ease: [0.4, 0, 0.2, 1] } }}
            aria-live="polite"
            aria-atomic="true"
        >
            <AnimatePresence mode="wait" initial={false}>
                <motion.span
                    key={ROTATING_WORDS[idx]}
                    initial={{ opacity: 0, y: 10, filter: "blur(6px)" }}
                    animate={{ opacity: 1, y: 0, filter: "blur(0px)" }}
                    exit={{ opacity: 0, y: -8, filter: "blur(6px)" }}
                    transition={{ duration: 0.3, ease: [0.22, 1, 0.36, 1] }}
                    style={{ display: "block", whiteSpace: "nowrap" }}
                >
                    {ROTATING_WORDS[idx]}
                </motion.span>
            </AnimatePresence>
        </motion.span>
    );
}

function StartupCard({ item }: { item: Startup }) {
    return (
        <a
            href={item.url}
            target="_blank"
            rel="noopener noreferrer"
            className="ss-card"
            aria-label={`Visit ${item.name} at ${item.domain}`}
            data-domain={item.domain}
        >
            <Image
                src={item.src}
                alt={item.name}
                width={item.width}
                height={30}
                unoptimized
                className="ss-card-logo"
            />
        </a>
    );
}

function MarqueeRow({ items, dir }: { items: Startup[]; dir: "ltr" | "rtl" }) {
    const doubled = [...items, ...items];
    return (
        <div className={`ss-track ss-track--${dir}`} aria-hidden="true">
            {doubled.map((item, i) => (
                <StartupCard key={`${item.name}-${i}`} item={item} />
            ))}
        </div>
    );
}

export function TechEcosystemSection() {
    const allNames = [...new Set([...ROW_1, ...ROW_2, ...ROW_3].map((s) => s.name))].join(", ");
    return (
        <section className="ss-section" aria-labelledby="ss-h2">
            <div className="shell ss-intro-wrap">
                <p className="eyebrow">GLOBAL TRUST NETWORK</p>
                <h2 id="ss-h2">
                    Trusted by Leading Global{" "}
                    <RotatingWord />
                </h2>
                <p className="ss-lead">
                    A curated look at innovative startups and early-stage ventures
                    shaping specialized industries across the global technology landscape.
                </p>
            </div>

            <div
                className="ss-marquee-wrap"
                role="img"
                aria-label={`Featured organizations: ${allNames}`}
            >
                <MarqueeRow items={ROW_1} dir="ltr" />
                <MarqueeRow items={ROW_2} dir="rtl" />
                <MarqueeRow items={ROW_3} dir="ltr" />
            </div>
        </section>
    );
}
