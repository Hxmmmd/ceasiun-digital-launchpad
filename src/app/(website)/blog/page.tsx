"use client";
import Link from "next/link";
import { useMemo, useState } from "react";
import { Search } from "lucide-react";
import { Layout, meta } from "@/components/site";
import { Input } from "@/components/ui/input";
import { blogPosts } from "@/data/blog-posts";

function readingTime(body: string) {
    return Math.max(1, Math.ceil(body.split(/\s+/).length / 200));
}

export default function BlogListingPage() {
    const posts = useMemo(
        () =>
            blogPosts
                .filter((post) => post.status === "published")
                .sort(
                    (a, b) =>
                        new Date(b.published_at ?? 0).getTime() -
                        new Date(a.published_at ?? 0).getTime(),
                ),
        [],
    );
    const [searchQuery, setSearchQuery] = useState("");
    const [selectedCategory, setSelectedCategory] = useState("All");

    const categories = [
        "All",
        ...new Set(posts.map((post) => post.category).filter(Boolean)),
    ];

    const filteredPosts = useMemo(() => {
        return posts.filter((post) => {
            const matchesCategory =
                selectedCategory === "All" ||
                post.category === selectedCategory;
            const matchesSearch = (post.title + " " + post.excerpt)
                .toLowerCase()
                .includes(searchQuery.toLowerCase());
            return matchesCategory && matchesSearch;
        });
    }, [posts, searchQuery, selectedCategory]);

    return (
        <Layout>
            {/* ── Hero ──────────────────────────────────────────────────────────── */}
            <section className="about-hero">
                <div className="shell about-hero-inner">
                    <p className="eyebrow">Insights &amp; Articles</p>
                    <h1 className="about-hero-title">
                        Useful thinking for
                        <br />
                        <em>digital operators.</em>
                    </h1>
                    <p className="about-hero-copy">
                        Practical perspectives across the disciplines that shape
                        modern digital growth.
                    </p>
                </div>
            </section>

            <section className="new-section">
                <div className="shell">
                    {/* Search & Category Filter */}
                    <div className="blog-tools">
                        <label>
                            <Search />
                            <Input
                                aria-label="Search articles"
                                value={searchQuery}
                                onChange={(e) => setSearchQuery(e.target.value)}
                                placeholder="Search insights by topic or keyword…"
                            />
                        </label>

                        {categories.length > 1 && (
                            <div className="filters">
                                {categories.map((category) => (
                                    <button
                                        key={category}
                                        className={
                                            selectedCategory === category
                                                ? "selected"
                                                : ""
                                        }
                                        onClick={() =>
                                            setSelectedCategory(category)
                                        }
                                        type="button"
                                    >
                                        {category}
                                    </button>
                                ))}
                            </div>
                        )}
                    </div>

                    {/* Post Grid */}
                    {filteredPosts.length > 0 ? (
                        <div className="post-grid">
                            {filteredPosts.map((post, index) => (
                                <Link
                                    href={`/blog/${post.slug}`}
                                    key={post.id}
                                    className={
                                        index === 0
                                            ? "post-card post-card-featured"
                                            : "post-card"
                                    }
                                >
                                    <span>{post.category}</span>
                                    <h2>{post.title}</h2>
                                    <p>{post.excerpt}</p>
                                    <small>
                                        {post.published_at &&
                                            new Date(
                                                post.published_at,
                                            ).toLocaleDateString("en-US", {
                                                month: "long",
                                                day: "numeric",
                                                year: "numeric",
                                            })}
                                        {" · "}
                                        {readingTime(post.body)} min read
                                    </small>
                                </Link>
                            ))}
                        </div>
                    ) : (
                        <div className="empty-proof">
                            <h3>No published insights yet.</h3>
                            <p>
                                The Ceasiun team is currently preparing initial
                                articles and guides.
                            </p>
                        </div>
                    )}
                </div>
            </section>
        </Layout>
    );
}

export { meta };
