"use client";

import { useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { Plus } from "lucide-react";
import { RotatingBrandTile } from "@/components/page-components/RotatingBrandTile";
import "./FAQComponent.css";

const FAQ_HEADING_WORDS = ["Questions", "Queries"];

const faqGroups = [
    {
        label: "General",
        items: [
            ["What kind of businesses do you work with?", "Ceasiun works with startups, small businesses, growing teams, e-commerce businesses, and larger enterprises. We adapt to your situation — from a first digital product to a complex business system."],
            ["Do you work with businesses outside Pakistan?", "Yes. We work with clients internationally. Projects are managed remotely with structured communication, shared workspaces, and milestone-based delivery."],
            ["Can you build custom software for my business?", "Yes. We build CRM systems, management dashboards, inventory tools, e-commerce platforms, and other bespoke software built around your specific requirements."],
            ["Do you develop mobile applications?", "Yes. We develop iOS and Android applications using React Native, allowing a single codebase to work across both platforms without compromising the native experience."],
        ],
    },
    {
        label: "Projects",
        items: [
            ["How do projects begin?", "Every project starts with a conversation about your objective, current situation, and desired outcome. From there, we define scope, milestones, and a clear first step — before any commitment is made."],
            ["What does the project process look like?", "We follow a structured process: Discovery → Planning → Design & Development → Testing & Delivery → Ongoing Support. You have full visibility at every stage through the client workspace."],
            ["Can I track my project in real time?", "Yes. Every project comes with a client workspace where you can see progress, review deliverables, leave feedback, and access all project files and invoices."],
            ["What if my requirements change during the project?", "Reasonable scope changes are part of the process. We discuss changes openly, assess their impact on timeline and cost, and agree on how to proceed before implementation."],
        ],
    },
    {
        label: "Payments",
        items: [
            ["How are payments structured?", "Projects require a 30% advance to begin. The remaining balance is paid across defined project milestones. Local and international payment methods are supported."],
            ["Do you offer monthly services?", "Yes. We offer monthly retainer arrangements for ongoing development, marketing, managed technology services, and long-term partnerships."],
            ["Is there a minimum project size?", "We work with projects of varying sizes. The right starting point is a conversation about what you need — from that we can tell you whether and how we can help."],
        ],
    },
];

export function FAQComponent() {
    const categories = Object.fromEntries(
        faqGroups.map((group, index) => [String(index), group.label])
    );
    const faqData = Object.fromEntries(
        faqGroups.map((group, index) => [
        String(index),
        group.items.map(([question, answer]) => ({ question, answer })),
        ])
    );
    const categoryKeys = Object.keys(categories);
    const [selectedCategory, setSelectedCategory] = useState(categoryKeys[0] ?? "");
    const questions = faqData[selectedCategory] ?? [];

    return (
        <section id="faq" className="new-section faq-section">
        
            <div className="faq-system faq-tabs-component" aria-label="Before we begin.">
            <div className="faq-header">
                <span className="eyebrow">Questions, answered</span>
                <h2>Frequently Asked <RotatingBrandTile words={FAQ_HEADING_WORDS} /></h2>
                <span className="faq-orbit" aria-hidden="true" />
            </div>
            <div className="faq-tabs" role="tablist" aria-label="FAQ categories">
                {categoryKeys.map((key) => (
                <button
                    key={key}
                    type="button"
                    role="tab"
                    aria-selected={selectedCategory === key}
                    className={selectedCategory === key ? "is-active" : ""}
                    onClick={() => setSelectedCategory(key)}
                >
                    <span>{categories[key]}</span>
                    <b>{String(faqData[key]?.length ?? 0).padStart(2, "0")}</b>
                    <AnimatePresence>
                    {selectedCategory === key && (
                        <motion.i
                        initial={{ scaleX: 0 }}
                        animate={{ scaleX: 1 }}
                        exit={{ scaleX: 0 }}
                        transition={{ duration: 0.35 }}
                        />
                    )}
                    </AnimatePresence>
                </button>
                ))}
            </div>
            <div
                className="faq-list"
                role="tabpanel"
                aria-label={`${categories[selectedCategory] ?? "FAQ"} questions`}
            >
                <AnimatePresence mode="wait">
                <motion.div
                    key={selectedCategory}
                    initial={{ opacity: 0, y: 12 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -8 }}
                    transition={{ duration: 0.1 }}
                >
                    {questions.map((faq, index) => (
                    <FAQItem key={faq.question} question={faq.question} answer={faq.answer} index={index} />
                    ))}
                </motion.div>
                </AnimatePresence>
            </div>
            </div>
        
        </section>
    );
}

function FAQItem({ question, answer, index }: { question: string; answer: string; index: number }) {
    const [isOpen, setIsOpen] = useState(false);
    return (
        <motion.div
            className={`faq-item ${isOpen ? "is-open" : ""}`}
            animate={isOpen ? "open" : "closed"}
            onClick={() => setIsOpen((value) => !value)}
            role="button"
            tabIndex={0}
            aria-expanded={isOpen}
            onKeyDown={(e) => {
                if (e.key === "Enter" || e.key === " ") {
                    e.preventDefault();
                    setIsOpen((value) => !value);
                }
            }}
        >
            <div className="faq-item-inner">
                <span className="faq-q-number">{String(index + 1).padStart(2, "0")}</span>
                <div className="faq-main-col">
                    <div className="faq-q-text">{question}</div>
                    <motion.div
                        initial={false}
                        animate={{
                            height: isOpen ? "auto" : 0,
                            opacity: isOpen ? 1 : 0,
                        }}
                        transition={{ duration: 0.22, ease: "easeInOut" }}
                        className="faq-answer-wrap"
                    >
                        <p className="faq-answer-text">{answer}</p>
                    </motion.div>
                </div>
                <motion.span
                    className="faq-icon-wrap"
                    animate={{ rotate: isOpen ? 45 : 0 }}
                    transition={{ duration: 0.2, ease: "easeOut" }}
                >
                    <Plus aria-hidden="true" className="faq-plus-icon" />
                </motion.span>
            </div>
        </motion.div>
    );
}

export default FAQComponent;
