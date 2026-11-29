import { describe, expect, it, vi } from "vitest";
import {
    downloadSocialAttachment,
    isMetaAttachmentUrl,
    MAX_SOCIAL_ATTACHMENT_BYTES,
} from "@wacrm/lib/meta/social-media";

function fetchResponse(
    body: Uint8Array,
    contentType = "image/jpeg",
    contentLength = String(body.byteLength),
) {
    const data = new ArrayBuffer(body.byteLength);
    new Uint8Array(data).set(body);
    return new Response(data, {
        status: 200,
        headers: {
            "content-type": contentType,
            "content-length": contentLength,
        },
    });
}

describe("social media attachment safeguards", () => {
    it("allows HTTPS Meta CDN hosts and rejects non-Meta or unsafe URLs", () => {
        expect(
            isMetaAttachmentUrl("https://lookaside.fbsbx.com/image.jpg"),
        ).toBe(true);
        expect(
            isMetaAttachmentUrl("https://scontent.xx.fbcdn.net/image.jpg"),
        ).toBe(true);
        expect(
            isMetaAttachmentUrl("http://lookaside.fbsbx.com/image.jpg"),
        ).toBe(false);
        expect(
            isMetaAttachmentUrl(
                "https://lookaside.fbsbx.com.evil.test/image.jpg",
            ),
        ).toBe(false);
        expect(
            isMetaAttachmentUrl(
                "https://user:pass@lookaside.fbsbx.com/image.jpg",
            ),
        ).toBe(false);
    });

    it("downloads supported media with a bearer token and manual redirects", async () => {
        const fetcher = vi.fn(async (_url: string, init: RequestInit) => {
            expect(new Headers(init.headers).get("authorization")).toBe(
                "Bearer secret-token",
            );
            expect(init.redirect).toBe("manual");
            return fetchResponse(new Uint8Array([1, 2, 3]));
        });
        await expect(
            downloadSocialAttachment({
                url: "https://lookaside.fbsbx.com/image.jpg",
                accessToken: "secret-token",
                fetcher,
            }),
        ).resolves.toMatchObject({
            contentType: "image/jpeg",
            contentTypeKind: "image",
            data: new Uint8Array([1, 2, 3]),
        });
    });

    it("rejects redirects, non-media MIME types, mismatched types, and oversized files", async () => {
        const fetcher = vi.fn(async () =>
            fetchResponse(new Uint8Array([1]), "text/html"),
        );
        await expect(
            downloadSocialAttachment({
                url: "https://lookaside.fbsbx.com/file",
                accessToken: "t",
                fetcher,
            }),
        ).resolves.toBeNull();
        expect(fetcher).toHaveBeenCalledTimes(1);
        await expect(
            downloadSocialAttachment({
                url: "https://lookaside.fbsbx.com/file",
                accessToken: "t",
                fetcher: async () =>
                    new Response(null, {
                        status: 302,
                        headers: { location: "https://evil.test/file" },
                    }),
            }),
        ).resolves.toBeNull();
        await expect(
            downloadSocialAttachment({
                url: "https://lookaside.fbsbx.com/file",
                accessToken: "t",
                declaredMimeType: "video/mp4",
                fetcher: async () =>
                    fetchResponse(new Uint8Array([1]), "image/jpeg"),
            }),
        ).resolves.toBeNull();
        await expect(
            downloadSocialAttachment({
                url: "https://lookaside.fbsbx.com/file",
                accessToken: "t",
                declaredFileSize: MAX_SOCIAL_ATTACHMENT_BYTES + 1,
                fetcher: vi.fn(),
            }),
        ).resolves.toBeNull();
    });

    it("enforces the transfer cap even when the response omits Content-Length", async () => {
        const fetcher = async () =>
            fetchResponse(
                new Uint8Array(MAX_SOCIAL_ATTACHMENT_BYTES + 1),
                "image/jpeg",
                "",
            );
        await expect(
            downloadSocialAttachment({
                url: "https://lookaside.fbsbx.com/file",
                accessToken: "t",
                fetcher,
            }),
        ).resolves.toBeNull();
    });
});
