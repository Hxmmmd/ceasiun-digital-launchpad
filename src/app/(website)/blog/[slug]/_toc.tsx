"use client";
import { useState, useEffect } from "react";

const idFor = (t: string) => t.toLowerCase().replace(/[^a-z0-9]+/g, "-");

export function BlogToc({ body }: { body: string }) {
    const [activeId, setActiveId] = useState("");

    useEffect(() => {
        const handleHashChange = () => setActiveId(window.location.hash.slice(1));
        window.addEventListener("hashchange", handleHashChange);
        if (window.location.hash) handleHashChange();
        return () => window.removeEventListener("hashchange", handleHashChange);
    }, []);

    const headings = body
        .split("\n")
        .filter((line) => line.trim().startsWith("## "))
        .map((line) => line.trim().slice(3));

    if (headings.length === 0) return null;

    return (
        <aside className="legal-toc">
            <p className="eyebrow">On this page</p>
            {headings.map((title) => {
                const id = idFor(title);
                return (
                    <a
                        key={title}
                        href={`#${id}`}
                        className={activeId === id ? "active" : ""}
                        onClick={() => setActiveId(id)}
                    >
                        {title}
                    </a>
                );
            })}
        </aside>
    );
}
