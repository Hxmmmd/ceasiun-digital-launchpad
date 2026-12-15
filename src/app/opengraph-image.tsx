import { ImageResponse } from "next/og";

export const alt = "Ceasiun — Digital Growth Partner";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export default function OpengraphImage() {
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
            <div style={{ display: "flex", alignItems: "center", gap: 16 }}>
                <div
                    style={{
                        width: 48,
                        height: 48,
                        borderRadius: 10,
                        background: "#fff",
                        display: "flex",
                        alignItems: "center",
                        justifyContent: "center",
                        color: "#08090b",
                        fontSize: 28,
                        fontWeight: 800,
                    }}
                >
                    C
                </div>
                <div style={{ color: "#ffffff", fontSize: 32, fontWeight: 700 }}>
                    Ceasiun
                </div>
            </div>
            <div style={{ display: "flex", flexDirection: "column", gap: 24 }}>
                <div
                    style={{
                        color: "#ffffff",
                        fontSize: 64,
                        fontWeight: 700,
                        lineHeight: 1.1,
                        maxWidth: 900,
                    }}
                >
                    Digital Growth Partner
                </div>
                <div
                    style={{
                        color: "#888",
                        fontSize: 28,
                        lineHeight: 1.4,
                        maxWidth: 820,
                    }}
                >
                    Websites, apps, marketing & AI automation for ambitious businesses.
                </div>
            </div>
            <div style={{ color: "#555", fontSize: 22 }}>ceasiun.com</div>
        </div>,
        size,
    );
}
