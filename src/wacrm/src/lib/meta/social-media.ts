import { extensionForMime } from "@wacrm/lib/media/filename";

export const MAX_SOCIAL_ATTACHMENT_BYTES = 16 * 1024 * 1024;

const MIME_KINDS: Record<string, "image" | "video" | "audio" | "document"> = {
    "image/jpeg": "image",
    "image/png": "image",
    "image/webp": "image",
    "image/gif": "image",
    "video/mp4": "video",
    "video/quicktime": "video",
    "audio/mpeg": "audio",
    "audio/mp4": "audio",
    "audio/ogg": "audio",
    "audio/aac": "audio",
    "audio/amr": "audio",
    "application/pdf": "document",
    "application/msword": "document",
    "application/vnd.openxmlformats-officedocument.wordprocessingml.document":
        "document",
    "application/vnd.ms-excel": "document",
    "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet":
        "document",
    "application/vnd.ms-powerpoint": "document",
    "application/vnd.openxmlformats-officedocument.presentationml.presentation":
        "document",
    "text/plain": "document",
};

export interface SocialAttachmentDownload {
    data: Uint8Array;
    contentType: string;
    contentTypeKind: "image" | "video" | "audio" | "document";
    extension: string;
}

export interface SocialAttachmentFetchResponse {
    ok: boolean;
    status: number;
    headers: Headers;
    body: ReadableStream<Uint8Array> | null;
}

export type SocialAttachmentFetcher = (
    url: string,
    init: RequestInit,
) => Promise<SocialAttachmentFetchResponse>;

export function isMetaAttachmentUrl(value: string): boolean {
    let url: URL;
    try {
        url = new URL(value);
    } catch {
        return false;
    }
    if (
        url.protocol !== "https:" ||
        url.username ||
        url.password ||
        (url.port && url.port !== "443")
    )
        return false;
    const host = url.hostname.toLowerCase();
    return [".fbcdn.net", ".fbsbx.com", ".cdninstagram.com"].some((suffix) =>
        host.endsWith(suffix),
    );
}

function normalizedMime(value: string | null): string | null {
    if (!value) return null;
    const mime = value.split(";", 1)[0].trim().toLowerCase();
    return MIME_KINDS[mime] ? mime : null;
}

/** Fetch and validate webhook media without following redirects or sending a Meta token off-domain. */
export async function downloadSocialAttachment(input: {
    url: string;
    accessToken: string;
    declaredMimeType?: string | null;
    declaredFileSize?: number | null;
    maxBytes?: number;
    fetcher?: SocialAttachmentFetcher;
}): Promise<SocialAttachmentDownload | null> {
    if (!isMetaAttachmentUrl(input.url)) return null;
    const transferLimit = Math.min(
        MAX_SOCIAL_ATTACHMENT_BYTES,
        input.maxBytes ?? MAX_SOCIAL_ATTACHMENT_BYTES,
    );
    if (transferLimit <= 0) return null;
    if (
        input.declaredFileSize != null &&
        input.declaredFileSize > transferLimit
    )
        return null;

    let response: SocialAttachmentFetchResponse;
    try {
        response = await (input.fetcher ?? fetch)(input.url, {
            method: "GET",
            headers: { Authorization: `Bearer ${input.accessToken}` },
            redirect: "manual",
            cache: "no-store",
            signal: AbortSignal.timeout(15_000),
        });
    } catch {
        return null;
    }
    if (!response.ok || !response.body) return null;
    const announcedLength = Number(response.headers.get("content-length"));
    if (Number.isFinite(announcedLength) && announcedLength > transferLimit) {
        await response.body.cancel();
        return null;
    }

    const contentType = normalizedMime(response.headers.get("content-type"));
    const declaredMime = normalizedMime(input.declaredMimeType ?? null);
    if (
        !contentType ||
        (declaredMime && MIME_KINDS[declaredMime] !== MIME_KINDS[contentType])
    ) {
        await response.body.cancel();
        return null;
    }

    const reader = response.body.getReader();
    const chunks: Uint8Array[] = [];
    let size = 0;
    try {
        while (true) {
            const { done, value } = await reader.read();
            if (done) break;
            size += value.byteLength;
            if (size > transferLimit) {
                await reader.cancel();
                return null;
            }
            chunks.push(value);
        }
    } catch {
        return null;
    }
    if (!size) return null;
    const data = new Uint8Array(size);
    let offset = 0;
    for (const chunk of chunks) {
        data.set(chunk, offset);
        offset += chunk.byteLength;
    }
    return {
        data,
        contentType,
        contentTypeKind: MIME_KINDS[contentType],
        extension: extensionForMime(contentType),
    };
}
