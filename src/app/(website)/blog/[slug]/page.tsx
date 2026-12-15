import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, ArrowRight, Clock } from "lucide-react";
import { Layout } from "@/components/site";
import { blogPosts } from "@/data/blog-posts";
import { BlogToc } from "./_toc";
import { blogVisuals } from "@/components/blog-visuals/registry";

const idFor = (t: string) => t.toLowerCase().replace(/[^a-z0-9]+/g, "-");

// Inline markdown: **bold**, *italic*, `code`
function parseInline(text: string): React.ReactNode[] {
    const regex = /(\*\*(.+?)\*\*)|(\*(.+?)\*)|(`(.+?)`)/g;
    const parts: React.ReactNode[] = [];
    let last = 0;
    let m: RegExpExecArray | null;
    let k = 0;
    while ((m = regex.exec(text)) !== null) {
        if (m.index > last) parts.push(text.slice(last, m.index));
        if (m[1]) parts.push(<strong key={k++}>{m[2]}</strong>);
        else if (m[3]) parts.push(<em key={k++}>{m[4]}</em>);
        else if (m[5]) parts.push(<code key={k++}>{m[6]}</code>);
        last = regex.lastIndex;
    }
    if (last < text.length) parts.push(text.slice(last));
    return parts.length ? parts : [text];
}

function RenderProseContent({ body, Visual }: { body: string; Visual?: React.ComponentType }) {
    if (!body) return null;
    const lines = body.split("\n");
    const els: React.ReactNode[] = [];
    let ulBuf: string[] = [];
    let olBuf: string[] = [];
    let h2Count = 0;
    let visualInserted = false;

    const flushUl = (key: number) => {
        if (!ulBuf.length) return;
        els.push(<ul key={`ul-${key}`}>{ulBuf.map((it, i) => <li key={i}>{parseInline(it)}</li>)}</ul>);
        ulBuf = [];
    };
    const flushOl = (key: number) => {
        if (!olBuf.length) return;
        els.push(<ol key={`ol-${key}`}>{olBuf.map((it, i) => <li key={i}>{parseInline(it)}</li>)}</ol>);
        olBuf = [];
    };

    for (let i = 0; i < lines.length; i++) {
        const t = lines[i].trim();
        if (t.startsWith("- ") || t.startsWith("* ")) { flushOl(i); ulBuf.push(t.slice(2)); continue; }
        const om = t.match(/^\d+\.\s+(.*)/);
        if (om) { flushUl(i); olBuf.push(om[1]); continue; }
        flushUl(i); flushOl(i);
        if (t.startsWith("### ")) els.push(<h3 id={idFor(t.slice(4))} key={i}>{parseInline(t.slice(4))}</h3>);
        else if (t.startsWith("## ")) {
            h2Count++;
            els.push(<h2 id={idFor(t.slice(3))} key={i}>{parseInline(t.slice(3))}</h2>);
        } else if (t.startsWith("> ")) els.push(<blockquote key={i}>{parseInline(t.slice(2))}</blockquote>);
        else if (t === "---") els.push(<hr key={i} />);
        else if (t) {
            els.push(<p key={i}>{parseInline(t)}</p>);
            // inject visual after first paragraph of the second h2 section
            if (Visual && !visualInserted && h2Count >= 2) {
                els.push(<figure key="article-visual" className="article-visual" aria-label="Diagram"><Visual /></figure>);
                visualInserted = true;
            }
        }
    }
    flushUl(lines.length); flushOl(lines.length);
    return <div className="blog-reading-content prose">{els}</div>;
}

// Map blog category → relevant service page
const SERVICE_CTA: Record<string, { label: string; url: string; desc: string }> = {
    "Website Development": { label: "Website Development", url: "/services/web-development", desc: "Build a website that attracts, converts, and grows with your business." },
    "Website Management": { label: "Website Management", url: "/services/management", desc: "Keep your website secure, fast, and updated without the stress." },
    "App Development": { label: "Mobile App Development", url: "/services/app-development", desc: "Build cross-platform iOS and Android apps that customers actually use." },
    "AI / Automation": { label: "AI Automation Services", url: "/services/automation", desc: "Automate repetitive work and add AI capabilities to your operations." },
    "Cyber Security": { label: "Cyber Security Services", url: "/services/security", desc: "Protect your business, customers, and infrastructure from digital threats." },
    "Managed Services": { label: "Managed IT Services", url: "/services/managed", desc: "Senior technical capability without the full-time hiring overhead." },
    "DevOps": { label: "Managed IT & DevOps", url: "/services/managed", desc: "CI/CD pipelines, cloud infrastructure, and reliable delivery practices." },
    "Branding": { label: "Branding Services", url: "/services/branding", desc: "Build a consistent brand identity that earns recognition and trust." },
    "Graphic Designing": { label: "Design Services", url: "/services/design", desc: "Visual systems, UI/UX, and marketing assets that make ideas clear." },
    "Digital Marketing": { label: "Digital Marketing", url: "/services/marketing", desc: "SEO, paid media, and lead generation connected by one clear strategy." },
    "Social Media Management": { label: "Social Media Management", url: "/services/social", desc: "Strategy, content, and daily account management to keep your brand active." },
    "Custom Software": { label: "Custom Software Development", url: "/services/web-development", desc: "Build software around your specific business workflows, not generic solutions that force compromise." },
    "E-commerce": { label: "E-commerce Development", url: "/services/web-development", desc: "Build an online store that handles your products, payments, and orders reliably." },
};

function extractTakeaways(body: string): string[] {
    const lines = body.split("\n");
    const listStart = lines.findIndex((l) => l.trim().startsWith("- ") || l.trim().startsWith("* "));
    if (listStart === -1) return [];
    const items: string[] = [];
    for (let i = listStart; i < lines.length && items.length < 5; i++) {
        const t = lines[i].trim();
        if (t.startsWith("- ") || t.startsWith("* ")) items.push(t.slice(2).replace(/\*\*/g, "").replace(/`/g, ""));
        else if (t && !t.startsWith("-") && !t.startsWith("*") && items.length > 0) break;
    }
    return items;
}

export function generateStaticParams() {
    return blogPosts
        .filter((p) => p.status === "published")
        .map((p) => ({ slug: p.slug }));
}

type Props = { params: Promise<{ slug: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
    const { slug } = await params;
    const post = blogPosts.find((p) => p.slug === slug && p.status === "published");
    if (!post) return { title: "Article Not Found — Ceasiun" };
    return {
        title: `${post.title} — Ceasiun`,
        description: post.excerpt,
        alternates: { canonical: `/blog/${slug}` },
        openGraph: {
            title: post.title,
            description: post.excerpt,
            type: "article",
            url: `/blog/${slug}`,
            ...(post.published_at && { publishedTime: post.published_at }),
            tags: post.tags,
        },
        twitter: { card: "summary_large_image", title: post.title, description: post.excerpt },
    };
}

export default async function BlogPostPage({ params }: Props) {
    const { slug } = await params;
    const post = blogPosts.find((p) => p.slug === slug && p.status === "published");
    if (!post) notFound();

    const readingTime = Math.max(1, Math.ceil(post.body.split(/\s+/).length / 200));
    const takeaways = extractTakeaways(post.body);
    const cta = SERVICE_CTA[post.category];

    const related = blogPosts
        .filter((p) => p.status === "published" && p.slug !== post.slug && p.category === post.category)
        .slice(0, 3);

    const media = (post as typeof post & { media_urls?: string | string[] }).media_urls;
    const mediaUrls = Array.isArray(media)
        ? media
        : (media?.split("\\n").map((u) => u.trim()).filter(Boolean) ?? []);

    return (
        <Layout>
            <script
                type="application/ld+json"
                dangerouslySetInnerHTML={{
                    __html: JSON.stringify({
                        "@context": "https://schema.org",
                        "@type": "BreadcrumbList",
                        itemListElement: [
                            { "@type": "ListItem", position: 1, name: "Home", item: "https://ceasiun.com" },
                            { "@type": "ListItem", position: 2, name: "Insights", item: "https://ceasiun.com/blog" },
                            { "@type": "ListItem", position: 3, name: post.title, item: `https://ceasiun.com/blog/${post.slug}` },
                        ],
                    }).replace(/</g, "\\u003c"),
                }}
            />
            <script
                type="application/ld+json"
                dangerouslySetInnerHTML={{
                    __html: JSON.stringify({
                        "@context": "https://schema.org",
                        "@type": "Article",
                        headline: post.title,
                        description: post.excerpt,
                        author: { "@type": "Organization", name: "Ceasiun", url: "https://ceasiun.com" },
                        publisher: { "@type": "Organization", name: "Ceasiun", url: "https://ceasiun.com" },
                        ...(post.published_at && { datePublished: post.published_at }),
                        url: `https://ceasiun.com/blog/${post.slug}`,
                        keywords: post.tags?.join(", "),
                    }).replace(/</g, "\\u003c"),
                }}
            />

            <article className="article shell">
                {/* Back link */}
                <Link href="/blog" className="article-back">
                    <ArrowLeft size={14} /> All Insights
                </Link>

                {/* Header */}
                <header className="article-header">
                    <span className="article-category eyebrow">{post.category}</span>
                    <h1>{post.title}</h1>
                    <p className="lede">{post.excerpt}</p>
                    <div className="article-meta">
                        <span>By {post.author}</span>
                        {post.published_at && (
                            <span>
                                {new Date(post.published_at).toLocaleDateString("en-US", {
                                    month: "long", day: "numeric", year: "numeric",
                                })}
                            </span>
                        )}
                        <span className="article-reading-time">
                            <Clock size={12} /> {readingTime} min read
                        </span>
                    </div>
                    {post.tags && post.tags.length > 0 && (
                        <div className="article-tags">
                            {post.tags.map((tag) => (
                                <span key={tag} className="article-tag">{tag}</span>
                            ))}
                        </div>
                    )}
                </header>

                {post.cover_url && (
                    <img src={post.cover_url} alt={post.title} className="article-cover" />
                )}
                {mediaUrls.map((url, index) => (
                    <img key={`${url}-${index}`} src={url} alt={`${post.title} illustration ${index + 1}`} className="article-media" />
                ))}

                {/* Key takeaways */}
                {takeaways.length >= 3 && (
                    <div className="article-takeaways">
                        <p className="eyebrow">Key Takeaways</p>
                        <ul>
                            {takeaways.map((item, i) => <li key={i}>{item}</li>)}
                        </ul>
                    </div>
                )}

                {/* Body + TOC (visual injected inline after 2nd section heading) */}
                <div className="blog-reading-layout">
                    <BlogToc body={post.body} />
                    <RenderProseContent body={post.body} Visual={blogVisuals[post.slug]} />
                </div>

                {/* Service CTA */}
                {cta && (
                    <div className="article-service-cta">
                        <div>
                            <p className="eyebrow">Related Service</p>
                            <strong>{cta.label}</strong>
                            <p>{cta.desc}</p>
                        </div>
                        <Link href={cta.url} className="article-cta-link">
                            Explore {cta.label} <ArrowRight size={14} />
                        </Link>
                    </div>
                )}

                {/* Tags footer */}
                {post.tags && post.tags.length > 0 && (
                    <div className="article-footer-tags">
                        <span>Tags:</span>
                        {post.tags.map((tag) => (
                            <span key={tag} className="article-tag article-tag-sm">{tag}</span>
                        ))}
                    </div>
                )}

                {/* Related articles */}
                {related.length > 0 && (
                    <section className="article-related">
                        <p className="eyebrow">More in {post.category}</p>
                        <div className="related-posts-grid">
                            {related.map((r) => {
                                const rt = Math.max(1, Math.ceil(r.body.split(/\s+/).length / 200));
                                return (
                                    <Link key={r.id} href={`/blog/${r.slug}`} className="related-post-card">
                                        <span className="eyebrow">{r.category}</span>
                                        <strong>{r.title}</strong>
                                        <p>{r.excerpt}</p>
                                        <small><Clock size={11} /> {rt} min read</small>
                                    </Link>
                                );
                            })}
                        </div>
                    </section>
                )}
            </article>
        </Layout>
    );
}
