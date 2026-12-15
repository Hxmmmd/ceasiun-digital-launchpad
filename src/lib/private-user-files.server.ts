import { getCloudflareContext } from "@opennextjs/cloudflare";
import { randomUUID } from "node:crypto";
import { decryptPrivateBytes, encryptPrivateBytes } from "./private-user-data";

async function getBucket() {
    const { env } = await getCloudflareContext({ async: true });
    const bucket = (env as CloudflareEnv).CEASIUN_PRIVATE_FILES;
    if (!bucket) throw new Error("Private file storage is not configured.");
    return bucket;
}

export async function storePrivateUserFile(input: {
    userId: string;
    kind: string;
    bytes: Buffer;
    contentType: string;
}) {
    const key = `private-users/${input.userId}/${input.kind}/${randomUUID()}`;
    const encrypted = encryptPrivateBytes(input.bytes);
    await (
        await getBucket()
    ).put(key, encrypted, {
        httpMetadata: { contentType: "application/octet-stream" },
        customMetadata: { kind: input.kind, contentType: input.contentType },
    });
    return key;
}

export async function readPrivateUserFile(key: string) {
    const object = await (await getBucket()).get(key);
    if (!object) return null;
    return decryptPrivateBytes(Buffer.from(await object.arrayBuffer()));
}

export async function deletePrivateUserFile(key: string) {
    await (await getBucket()).delete(key);
}
