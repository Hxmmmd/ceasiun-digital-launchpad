"use client";

import { useState, useEffect } from "react";
import { motion, AnimatePresence, useReducedMotion } from "framer-motion";
import { Rocket, Building2, TrendingUp, ShoppingBag, Globe } from "lucide-react";
import type { LucideIcon } from "lucide-react";

type ClientType = {
    icon: LucideIcon;
    title: string;
    tagline: string;
};

const WHO_DATA: ClientType[] = [
    {
        icon: Rocket,
        title: "Startups & Founders",
        tagline: "Build the right foundation fast.",
    },
    {
        icon: Building2,
        title: "Small Businesses",
        tagline: "Get the digital tools your business needs.",
    },
    {
        icon: TrendingUp,
        title: "Growing Teams",
        tagline: "Scale your systems and reach.",
    },
    {
        icon: ShoppingBag,
        title: "E-commerce",
        tagline: "Sell more with less friction.",
    },
    {
        icon: Globe,
        title: "Enterprises",
        tagline: "Manage complexity. Operate efficiently.",
    },
];

const HEADING_PHRASES = ["growth.", "scale.", "business.", "change."];

function RotatingPhrase() {
    const [idx, setIdx] = useState(0);
    useEffect(() => {
        const t = setInterval(() => setIdx((p) => (p + 1) % HEADING_PHRASES.length), 2800);
        return () => clearInterval(t);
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
                    key={HEADING_PHRASES[idx]}
                    initial={{ opacity: 0, y: 10, filter: "blur(6px)" }}
                    animate={{ opacity: 1, y: 0, filter: "blur(0px)" }}
                    exit={{ opacity: 0, y: -8, filter: "blur(6px)" }}
                    transition={{ duration: 0.3, ease: [0.22, 1, 0.36, 1] }}
                    style={{ display: "block", whiteSpace: "nowrap" }}
                >
                    {HEADING_PHRASES[idx]}
                </motion.span>
            </AnimatePresence>
        </motion.span>
    );
}

export function WhoWeWorkWith() {
    const reduceMotion = useReducedMotion();

    return (
        <section id="who" className="who3-section">
            <div className="shell who3-header">
                <p className="eyebrow">WHO WE WORK WITH</p>
                <h2>
                    Built for every stage of{" "}
                    <RotatingPhrase />
                </h2>
                <p className="who3-desc">
                    From first-time founders to established enterprises — we adapt
                    to where you are, not where you should be.
                </p>
            </div>

            <motion.ul
                className="shell who3-audience-list"
                aria-label="Businesses and teams we work with"
                initial={reduceMotion ? false : "hidden"}
                whileInView={reduceMotion ? undefined : "visible"}
                viewport={{ once: true, amount: 0.25 }}
                variants={{
                    hidden: {},
                    visible: { transition: { staggerChildren: 0.09 } },
                }}
            >
                {WHO_DATA.map((item) => {
                    const Icon = item.icon;
                    return (
                        <motion.li
                            key={item.title}
                            className="who3-audience"
                            variants={{
                                hidden: { opacity: 0, y: reduceMotion ? 0 : 14 },
                                visible: { opacity: 1, y: 0 },
                            }}
                            transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
                        >
                            <span className="who3-audience-icon" aria-hidden="true">
                                <Icon size={21} strokeWidth={1.5} />
                            </span>
                            <h3>{item.title}</h3>
                            <p>{item.tagline}</p>
                            <span className="who3-audience-accent" aria-hidden="true" />
                        </motion.li>
                    );
                })}
            </motion.ul>
        </section>
    );
}
