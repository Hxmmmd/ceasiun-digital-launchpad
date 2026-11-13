import { ImageResponse } from "next/og";

export const alt = "Invoify — free invoice generator";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export default function OpengraphImage() {
    return new ImageResponse(
        <div style={{ height: "100%", width: "100%", display: "flex", flexDirection: "column", justifyContent: "space-between", background: "#0F1017", padding: 72, fontFamily: "system-ui, sans-serif" }}>
            <div style={{ display: "flex", alignItems: "center", gap: 20 }}>
                <div style={{ width: 56, height: 56, borderRadius: 14, background: "#6C63FF", display: "flex", alignItems: "center", justifyContent: "center", color: "#fff", fontSize: 34, fontWeight: 700 }}>I</div>
                <div style={{ color: "#8E88F7", fontSize: 34, fontWeight: 700 }}>Invoify</div>
            </div>
            <div style={{ display: "flex", flexDirection: "column", gap: 20 }}>
                <div style={{ color: "#ECEDF3", fontSize: 66, fontWeight: 700, lineHeight: 1.1, maxWidth: 900 }}>Free invoice generator</div>
                <div style={{ color: "#969CB0", fontSize: 30, lineHeight: 1.35, maxWidth: 860 }}>Thirteen templates. Fill it in, download the PDF. No account.</div>
            </div>
            <div style={{ display: "flex", gap: 12, color: "#6E7488", fontSize: 24 }}>invoify.vercel.app</div>
        </div>,
        size
    );
}
