import { ImageResponse } from "next/og";
import { blogPosts } from "@/data/blog-posts";

export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export function generateStaticParams() {
    return blogPosts
        .filter((p) => p.status === "published")
        .map((p) => ({ slug: p.slug }));
}

type Props = { params: Promise<{ slug: string }> };

export default async function OpengraphImage({ params }: Props) {
    const { slug } = await params;
    const post = blogPosts.find((p) => p.slug === slug && p.status === "published");

    const title = post?.title ?? "Insights & Resources";
    const category = post?.category ?? "Ceasiun Blog";
    const excerpt = post?.excerpt ? post.excerpt.slice(0, 120) + (post.excerpt.length > 120 ? "…" : "") : "";

    return new ImageResponse(
        <div
            style={{
                height: "100%",
                width: "100%",
                display: "flex",
                flexDirection: "column",
                justifyContent: "space-between",
                background: "#08090b",
                padding: 72,
                fontFamily: "system-ui, sans-serif",
            }}
        >
            {/* Logo row */}
            <div style={{ display: "flex", alignItems: "center", gap: 16 }}>
                <div
                    style={{
                        width: 44,
                        height: 44,
                        borderRadius: 8,
                        background: "#fff",
                        display: "flex",
                        alignItems: "center",
                        justifyContent: "center",
                        color: "#08090b",
                        fontSize: 26,
                        fontWeight: 800,
                    }}
                >
                    C
                </div>
                <div style={{ color: "#aaa", fontSize: 26, fontWeight: 600 }}>Ceasiun</div>
                <div style={{ color: "#333", fontSize: 26 }}>·</div>
                <div
                    style={{
                        color: "#0ef",
                        fontSize: 20,
                        fontWeight: 600,
                        background: "rgba(0,238,255,0.08)",
                        padding: "4px 14px",
                        borderRadius: 4,
                        border: "1px solid rgba(0,238,255,0.25)",
                    }}
                >
                    {category}
                </div>
            </div>

            {/* Title + excerpt */}
            <div style={{ display: "flex", flexDirection: "column", gap: 20 }}>
                <div
                    style={{
                        color: "#ffffff",
                        fontSize: title.length > 60 ? 48 : 58,
                        fontWeight: 700,
                        lineHeight: 1.1,
                        maxWidth: 1050,
                    }}
                >
                    {title}
                </div>
                {excerpt && (
                    <div
                        style={{
                            color: "#888",
                            fontSize: 24,
                            lineHeight: 1.4,
                            maxWidth: 950,
                        }}
                    >
                        {excerpt}
                    </div>
                )}
            </div>

            {/* Footer */}
            <div style={{ color: "#444", fontSize: 20 }}>ceasiun.com/blog</div>
        </div>,
        size,
    );
}
