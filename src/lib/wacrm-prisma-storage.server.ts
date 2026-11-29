import "server-only";

import { createHmac, timingSafeEqual } from "node:crypto";
import { prisma } from "@/lib/prisma";
import type { WacrmDataIdentity } from "@/lib/wacrm-prisma-data.server";

export const WACRM_STORAGE_MAX_BYTES = 16 * 1024 * 1024;
const PUBLIC_URL_TTL_SECONDS = 365 * 24 * 60 * 60;
const allowedBuckets = new Set(["avatars", "flow-media", "chat-media"]);

function assertAccess(identity: WacrmDataIdentity, bucket: string, path: string) {
  if (!allowedBuckets.has(bucket) || path.includes("..") || path.startsWith("/")) {
    throw new Error("Invalid Customer Operations storage path.");
  }
  if (identity.system) return;
  const accountPath = `account-${identity.accountId}/`;
  const avatarPath = bucket === "avatars" && path.startsWith(`${identity.teamUserId}/`);
  if (!path.startsWith(accountPath) && !avatarPath) throw new Error("This file is outside your Team workspace.");
}

export async function storeWacrmObject(identity: WacrmDataIdentity, input: {
  bucket: string;
  path: string;
  data: Uint8Array;
  contentType: string;
  upsert?: boolean;
}) {
  assertAccess(identity, input.bucket, input.path);
  if (input.data.byteLength > WACRM_STORAGE_MAX_BYTES) throw new Error("File exceeds the 16 MB Customer Operations limit.");
  const bytes = new Uint8Array(input.data.byteLength);
  bytes.set(input.data);
  const accountId = identity.accountId || input.path.match(/^account-([0-9a-f-]{36})\//i)?.[1];
  if (!accountId) throw new Error("A Team workspace is required for file storage.");
  const where = { bucket_path: { bucket: input.bucket, path: input.path } };
  if (input.upsert) {
    await prisma.wacrmStorageObjects.upsert({
      where,
      create: { bucket: input.bucket, path: input.path, accountId, contentType: input.contentType, data: bytes, size: input.data.byteLength },
      update: { accountId, contentType: input.contentType, data: bytes, size: input.data.byteLength },
    });
  } else {
    await prisma.wacrmStorageObjects.create({
      data: { bucket: input.bucket, path: input.path, accountId, contentType: input.contentType, data: bytes, size: input.data.byteLength },
    });
  }
  return { path: input.path, publicUrl: createPublicWacrmStorageUrl(input.bucket, input.path) };
}

function storageSigningSecret() {
  const secret = process.env.BETTER_AUTH_SECRET;
  if (!secret) throw new Error("BETTER_AUTH_SECRET is required for Customer Operations media links.");
  return secret;
}

export function createPublicWacrmStorageUrl(bucket: string, path: string, expiresAt = Math.floor(Date.now() / 1000) + PUBLIC_URL_TTL_SECONDS) {
  const signature = createHmac("sha256", storageSigningSecret()).update(`${bucket}\n${path}\n${expiresAt}`).digest("hex");
  const origin = (process.env.NEXT_PUBLIC_SITE_URL ?? "https://ceasiun.com").replace(/\/$/, "");
  return `${origin}/crm/api/prisma-storage?bucket=${encodeURIComponent(bucket)}&path=${encodeURIComponent(path)}&expires=${expiresAt}&signature=${signature}`;
}

export function verifyPublicWacrmStorageUrl(bucket: string, path: string, expiresRaw: string | null, signature: string | null) {
  if (!expiresRaw || !signature || !/^\d+$/.test(expiresRaw) || !/^[0-9a-f]{64}$/i.test(signature)) return false;
  const expiresAt = Number(expiresRaw);
  const now = Math.floor(Date.now() / 1000);
  if (!Number.isSafeInteger(expiresAt) || expiresAt < now || expiresAt > now + PUBLIC_URL_TTL_SECONDS + 60) return false;
  const expected = createHmac("sha256", storageSigningSecret()).update(`${bucket}\n${path}\n${expiresAt}`).digest("hex");
  return timingSafeEqual(Buffer.from(signature, "hex"), Buffer.from(expected, "hex"));
}

export function createWacrmPrismaStorage(identity: WacrmDataIdentity) {
  return {
    from(bucket: string) {
      return {
        async upload(path: string, data: Uint8Array, options: { contentType?: string; upsert?: boolean }) {
          try {
            const result = await storeWacrmObject(identity, { bucket, path, data, contentType: options.contentType ?? "application/octet-stream", upsert: options.upsert });
            return { data: result, error: null };
          } catch (error) {
            return { error: { message: error instanceof Error ? error.message : "File upload failed." } };
          }
        },
        getPublicUrl(path: string) {
          return { data: { publicUrl: createPublicWacrmStorageUrl(bucket, path) } };
        },
        async remove(paths: string[]) {
          try {
            for (const path of paths) assertAccess(identity, bucket, path);
            const where = identity.system
              ? { bucket, path: { in: paths } }
              : { bucket, path: { in: paths }, accountId: identity.accountId };
            const result = await prisma.wacrmStorageObjects.deleteMany({ where });
            return { data: result, error: null };
          } catch (error) {
            return { data: null, error: { message: error instanceof Error ? error.message : "File deletion failed." } };
          }
        },
      };
    },
  };
}

export async function readWacrmObject(identity: WacrmDataIdentity, bucket: string, path: string) {
  assertAccess(identity, bucket, path);
  const where = identity.system
    ? { bucket_path: { bucket, path } }
    : { bucket_path: { bucket, path }, accountId: identity.accountId };
  return prisma.wacrmStorageObjects.findUnique({ where });
}
