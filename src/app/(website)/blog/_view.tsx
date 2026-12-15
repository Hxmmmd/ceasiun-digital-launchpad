"use client";
import Link from "next/link";
import { useMemo, useState } from "react";
import { Search, Clock, ArrowRight } from "lucide-react";
import { Layout, meta } from "@/components/site";
import { Input } from "@/components/ui/input";
import { blogPosts } from "@/data/blog-posts";
import { blogThumbnails } from "@/components/blog-visuals/thumbnails/registry";

function readingTime(body: string) {
    return Math.max(1, Math.ceil(body.split(/\s+/).length / 200));
}

export default function BlogListingPage() {
    const guideArticles = useMemo(
        () => blogPosts.filter((post) => post.status === "published" && post.type === "guide"),
        [],
    );

    const posts = useMemo(
        () =>
            blogPosts
                .filter((post) => post.status === "published" && post.type !== "guide")
                .sort(
                    (a, b) =>
                        new Date(b.published_at ?? 0).getTime() -
                        new Date(a.published_at ?? 0).getTime(),
                ),
        [],
    );

    const [searchQuery, setSearchQuery] = useState("");
    const [selectedCategory, setSelectedCategory] = useState("All");

    const categories = useMemo(() => {
        const cats = posts.map((p) => p.category).filter(Boolean);
        const counts: Record<string, number> = {};
        for (const c of cats) counts[c] = (counts[c] ?? 0) + 1;
        return [{ name: "All", count: posts.length }, ...Object.entries(counts).map(([name, count]) => ({ name, count }))];
    }, [posts]);

    const filteredPosts = useMemo(() => {
        return posts.filter((post) => {
            const matchesCategory = selectedCategory === "All" || post.category === selectedCategory;
            const matchesSearch = (post.title + " " + post.excerpt + " " + (post.tags?.join(" ") ?? ""))
                .toLowerCase()
                .includes(searchQuery.toLowerCase());
            return matchesCategory && matchesSearch;
        });
    }, [posts, searchQuery, selectedCategory]);

    const featured = filteredPosts[0];
    const rest = filteredPosts.slice(1).filter(p => p.tier !== 3);
    const specialized = filteredPosts.slice(1).filter(p => p.tier === 3);

    return (
        <Layout>
            {/* Hero */}
            <section className="about-hero">
                <div className="shell about-hero-inner">
                    <p className="eyebrow">Insights &amp; Articles</p>
                    <h1 className="about-hero-title">
                        Useful thinking for
                        <br />
                        <em>digital operators.</em>
                    </h1>
                    <p className="about-hero-copy">
                        Practical perspectives across the disciplines that shape modern digital growth — from web development and mobile apps to AI automation and cybersecurity.
                    </p>
                </div>
            </section>

            <section className="new-section">
                <div className="shell">
                    {/* Search */}
                    <div className="blog-search-row">
                        <label className="blog-search-label">
                            <Search size={16} />
                            <Input
                                aria-label="Search articles"
                                value={searchQuery}
                                onChange={(e) => setSearchQuery(e.target.value)}
                                placeholder="Search by topic, keyword or tag…"
                            />
                        </label>
                    </div>

                    {/* Category filters */}
                    {categories.length > 1 && (
                        <div className="blog-category-filters">
                            {categories.map(({ name, count }) => (
                                <button
                                    key={name}
                                    className={`blog-filter-pill${selectedCategory === name ? " active" : ""}`}
                                    onClick={() => setSelectedCategory(name)}
                                    type="button"
                                >
                                    {name}
                                    <span className="pill-count">{count}</span>
                                </button>
                            ))}
                        </div>
                    )}

                    {/* Client Guides — always shown above search results */}
                    {guideArticles.length > 0 && (
                        <section className="blog-guides-section">
                            <div className="blog-guides-header">
                                <h2>New to Ceasiun? Start Here.</h2>
                                <p>Everything you need to understand our services, choose the right solution, and get started with Ceasiun.</p>
                            </div>
                            <div className="blog-guides-grid">
                                {guideArticles.map((post) => {
                                    const Thumb = blogThumbnails[post.slug];
                                    return (
                                        <Link key={post.slug} href={`/blog/${post.slug}`} className="blog-guide-card">
                                            <div className="blog-guide-thumb">
                                                {Thumb ? <Thumb /> : <div className="blog-guide-thumb-placeholder" />}
                                            </div>
                                            <div className="blog-guide-body">
                                                <span className="blog-guide-badge">Client Guide</span>
                                                <h3>{post.title}</h3>
                                                <p>{post.excerpt}</p>
                                                <span className="blog-guide-read">{readingTime(post.body)} min read →</span>
                                            </div>
                                        </Link>
                                    );
                                })}
                            </div>
                        </section>
                    )}

                    {filteredPosts.length === 0 ? (
                        <div className="empty-proof">
                            <h3>No articles found.</h3>
                            <p>Try a different search term or category.</p>
                        </div>
                    ) : (
                        <>
                            {/* Featured post */}
                            {featured && (
                                <Link href={`/blog/${featured.slug}`} className="blog-featured-card">
                                    <div className="blog-featured-content">
                                        <div className="blog-featured-meta">
                                            <span className="eyebrow">{featured.category}</span>
                                            <span className="blog-featured-reading">
                                                <Clock size={11} /> {readingTime(featured.body)} min read
                                            </span>
                                        </div>
                                        <h2>{featured.title}</h2>
                                        <p>{featured.excerpt}</p>
                                        {featured.tags && featured.tags.length > 0 && (
                                            <div className="blog-card-tags">
                                                {featured.tags.slice(0, 4).map((tag) => (
                                                    <span key={tag} className="blog-card-tag">{tag}</span>
                                                ))}
                                            </div>
                                        )}
                                        <div className="blog-featured-footer">
                                            <small>
                                                {featured.published_at &&
                                                    new Date(featured.published_at).toLocaleDateString("en-US", {
                                                        month: "long", day: "numeric", year: "numeric",
                                                    })}
                                            </small>
                                            <span className="blog-read-link">Read article <ArrowRight size={13} /></span>
                                        </div>
                                    </div>
                                    {blogThumbnails[featured.slug] && (
                                        <div className="blog-featured-thumb">
                                            {(() => { const Thumb = blogThumbnails[featured.slug]; return <Thumb />; })()}
                                        </div>
                                    )}
                                </Link>
                            )}

                            {/* Post grid */}
                            {rest.length > 0 && (
                                <div className="blog-post-grid">
                                    {rest.map((post) => (
                                        <Link href={`/blog/${post.slug}`} key={post.id} className="blog-post-card">
                                            {blogThumbnails[post.slug] && (
                                                <div className="blog-card-thumb">
                                                    {(() => { const Thumb = blogThumbnails[post.slug]; return <Thumb />; })()}
                                                </div>
                                            )}
                                            <span className="eyebrow">{post.category}</span>
                                            <h3>{post.title}</h3>
                                            <p>{post.excerpt}</p>
                                            {post.tags && post.tags.length > 0 && (
                                                <div className="blog-card-tags">
                                                    {post.tags.slice(0, 3).map((tag) => (
                                                        <span key={tag} className="blog-card-tag">{tag}</span>
                                                    ))}
                                                </div>
                                            )}
                                            <div className="blog-card-footer">
                                                <small>
                                                    {post.published_at &&
                                                        new Date(post.published_at).toLocaleDateString("en-US", {
                                                            month: "short", day: "numeric", year: "numeric",
                                                        })}
                                                </small>
                                                <small className="blog-card-reading">
                                                    <Clock size={11} /> {readingTime(post.body)} min
                                                </small>
                                            </div>
                                        </Link>
                                    ))}
                                </div>
                            )}

                            {/* Specialized Topics */}
                            {specialized.length > 0 && (
                                <div className="blog-specialized-section">
                                    <div className="blog-specialized-header">
                                        <span className="eyebrow">Specialized Topics</span>
                                        <p>Deep guides on specific services, industries, and technical subjects</p>
                                    </div>
                                    <div className="blog-post-grid">
                                        {specialized.map((post) => (
                                            <Link href={`/blog/${post.slug}`} key={post.id} className="blog-post-card">
                                                {blogThumbnails[post.slug] && (
                                                    <div className="blog-card-thumb">
                                                        {(() => { const Thumb = blogThumbnails[post.slug]; return <Thumb />; })()}
                                                    </div>
                                                )}
                                                <span className="eyebrow">{post.category}</span>
                                                <h3>{post.title}</h3>
                                                <p>{post.excerpt}</p>
                                                {post.tags && post.tags.length > 0 && (
                                                    <div className="blog-card-tags">
                                                        {post.tags.slice(0, 3).map((tag) => (
                                                            <span key={tag} className="blog-card-tag">{tag}</span>
                                                        ))}
                                                    </div>
                                                )}
                                                <div className="blog-card-footer">
                                                    <small>{post.published_at && new Date(post.published_at).toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" })}</small>
                                                    <small className="blog-card-reading"><Clock size={11} /> {readingTime(post.body)} min</small>
                                                </div>
                                            </Link>
                                        ))}
                                    </div>
                                </div>
                            )}
                        </>
                    )}
                </div>
            </section>
        </Layout>
    );
}

export { meta };
