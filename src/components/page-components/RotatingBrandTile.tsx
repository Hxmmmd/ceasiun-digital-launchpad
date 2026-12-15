"use client";

import { useEffect, useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";

type RotatingBrandTileProps = {
    words: readonly string[];
    intervalMs?: number;
};

export function RotatingBrandTile({
    words,
    intervalMs = 2800,
}: RotatingBrandTileProps) {
    const [index, setIndex] = useState(0);
    const reduceMotion = useReducedMotion();

    useEffect(() => {
        if (words.length < 2) return;
        const timer = window.setInterval(() => {
            setIndex((current) => (current + 1) % words.length);
        }, intervalMs);
        return () => window.clearInterval(timer);
    }, [intervalMs, words]);

    const word = words[index] ?? words[0] ?? "";

    return (
        <motion.span
            layout={!reduceMotion}
            className="brand-tile"
            aria-live="polite"
            aria-atomic="true"
            transition={{ layout: { duration: 0.38, ease: [0.4, 0, 0.2, 1] } }}
        >
            <AnimatePresence mode="wait" initial={false}>
                <motion.span
                    key={word}
                    initial={reduceMotion ? false : { opacity: 0, y: 8, filter: "blur(4px)" }}
                    animate={{ opacity: 1, y: 0, filter: "blur(0px)" }}
                    exit={reduceMotion ? undefined : { opacity: 0, y: -6, filter: "blur(4px)" }}
                    transition={{ duration: reduceMotion ? 0 : 0.25, ease: [0.4, 0, 0.2, 1] }}
                    style={{ display: "block", whiteSpace: "nowrap" }}
                >
                    {word}
                </motion.span>
            </AnimatePresence>
        </motion.span>
    );
}
