"use client";
import Link from "next/link";
import { useState } from "react";
import { CTA, Layout, meta } from "@/components/site";
import { caseStudies } from "@/data/case-studies";
import automation from "@/assets/work-automation.jpg";
import brand from "@/assets/work-brand.jpg";
import commerce from "@/assets/work-commerce.jpg";

const images = [commerce, automation, brand];

export default function WorkPage() {
    const [selectedCategory, setSelectedCategory] = useState("All");

    const cases = caseStudies.filter((item) => item.is_visible);
    const categories = ["All", ...new Set(cases.map((item) => item.category))];
    const filteredCases =
        selectedCategory === "All"
            ? cases
            : cases.filter((item) => item.category === selectedCategory);

    return (
        <Layout>
            <section className="about-hero">
                <div className="shell about-hero-inner">
                    <p className="eyebrow">Work &amp; Portfolio</p>
                    <h1 className="about-hero-title">
                        A record of deliberate
                        <br />
                        <em>problem solving.</em>
                    </h1>
                    <p className="about-hero-copy">
                        Engagements across web development, AI automation, and
                        brand work. Additional case studies are published as
                        client consent is obtained.
                    </p>
                </div>
            </section>

            <section className="section shell">
                <div className="filters">
                    {categories.map((category) => (
                        <button
                            className={
                                selectedCategory === category ? "selected" : ""
                            }
                            onClick={() => setSelectedCategory(category)}
                            key={category}
                            type="button"
                        >
                            {category}
                        </button>
                    ))}
                </div>

                <div className="work-grid">
                    {filteredCases.map((item, index) => (
                        <Link
                            href={`/work/${item.slug}`}
                            key={item.id}
                            className="work-card"
                        >
                            <img
                                src={images[index % images.length].src}
                                alt={item.title}
                                width={1200}
                                height={800}
                                loading="lazy"
                            />
                            <div>
                                <span>{item.category}</span>
                                <h2>{item.title}</h2>
                                <p>{item.summary}</p>
                            </div>
                        </Link>
                    ))}
                </div>
            </section>

            <CTA />
        </Layout>
    );
}

export { meta };
