import { NextResponse } from "next/server";
import { resolveWacrmTeamIdentity, WacrmTeamIdentityError } from "@/lib/wacrm-team-identity.server";
import { readWacrmObject, storeWacrmObject, verifyPublicWacrmStorageUrl, WACRM_STORAGE_MAX_BYTES } from "@/lib/wacrm-prisma-storage.server";
import { checkRateLimit, rateLimitResponse } from "@wacrm/lib/rate-limit";

const PRIVATE_HEADERS = { "Cache-Control": "private, no-store" };

function sameOrigin(request: Request) {
  const origin = request.headers.get("origin");
  return !origin || new URL(origin).host === request.headers.get("host");
}

function errorResponse(error: unknown) {
  if (error instanceof WacrmTeamIdentityError) {
    return NextResponse.json({ error: { message: error.message } }, { status: error.status, headers: PRIVATE_HEADERS });
  }
  const message = error instanceof Error ? error.message : "Customer Operations file request failed.";
  const status = /outside your Team workspace/.test(message) ? 403 : /Invalid Customer Operations storage path/.test(message) ? 400 : 500;
  return NextResponse.json({ error: { message } }, { status, headers: PRIVATE_HEADERS });
}

export async function POST(request: Request) {
  try {
    if (!sameOrigin(request)) return NextResponse.json({ error: { message: "Cross-site file requests are not allowed." } }, { status: 403, headers: PRIVATE_HEADERS });
    const contentLength = Number(request.headers.get("content-length") ?? 0);
    if (contentLength > WACRM_STORAGE_MAX_BYTES + 256_000) return NextResponse.json({ error: { message: "File exceeds the 16 MB limit." } }, { status: 413, headers: PRIVATE_HEADERS });
    const identity = await resolveWacrmTeamIdentity(request.headers);
    const limit = checkRateLimit(`wacrm-storage:${identity.teamUserId}`, { limit: 30, windowMs: 60_000 });
    if (!limit.success) return rateLimitResponse(limit);
    const form = await request.formData();
    const bucket = String(form.get("bucket") ?? "");
    const path = String(form.get("path") ?? "");
    const file = form.get("file");
    if (!(file instanceof File)) return NextResponse.json({ error: { message: "A file is required." } }, { status: 400, headers: PRIVATE_HEADERS });
    if (file.size > WACRM_STORAGE_MAX_BYTES) return NextResponse.json({ error: { message: "File exceeds the 16 MB limit." } }, { status: 413, headers: PRIVATE_HEADERS });
    await storeWacrmObject(identity, { bucket, path, data: new Uint8Array(await file.arrayBuffer()), contentType: String(form.get("contentType") || file.type || "application/octet-stream"), upsert: form.get("upsert") === "true" });
    return NextResponse.json({ path }, { headers: PRIVATE_HEADERS });
  } catch (error) {
    return errorResponse(error);
  }
}

export async function GET(request: Request) {
  try {
    const url = new URL(request.url);
    const bucket = url.searchParams.get("bucket") ?? "";
    const path = url.searchParams.get("path") ?? "";
    const signed = verifyPublicWacrmStorageUrl(bucket, path, url.searchParams.get("expires"), url.searchParams.get("signature"));
    const accessIdentity = signed
      ? { teamUserId: "", teamRole: "Signed media link", accountId: "", accountRole: "owner" as const, system: true }
      : await resolveWacrmTeamIdentity(request.headers);
    const object = await readWacrmObject(accessIdentity, bucket, path);
    if (!object) return NextResponse.json({ error: { message: "File not found." } }, { status: 404, headers: PRIVATE_HEADERS });
    return new Response(object.data, { headers: { "Content-Type": object.contentType, "Content-Length": String(object.size), ...(signed ? { "Cache-Control": "public, max-age=86400", "Access-Control-Allow-Origin": "*" } : PRIVATE_HEADERS), "X-Content-Type-Options": "nosniff" } });
  } catch (error) {
    return errorResponse(error);
  }
}

export async function DELETE(request: Request) {
  try {
    if (!sameOrigin(request)) return NextResponse.json({ error: { message: "Cross-site file requests are not allowed." } }, { status: 403, headers: PRIVATE_HEADERS });
    const identity = await resolveWacrmTeamIdentity(request.headers);
    const body = await request.json() as { bucket?: unknown; paths?: unknown };
    if (typeof body.bucket !== "string" || !Array.isArray(body.paths) || !body.paths.every((path) => typeof path === "string")) {
      return NextResponse.json({ error: { message: "Invalid file deletion request." } }, { status: 400, headers: PRIVATE_HEADERS });
    }
    for (const path of body.paths as string[]) await readWacrmObject(identity, body.bucket, path);
    const { prisma } = await import("@/lib/prisma");
    await prisma.wacrmStorageObjects.deleteMany({ where: { bucket: body.bucket, path: { in: body.paths as string[] }, accountId: identity.accountId } });
    return NextResponse.json({ deleted: (body.paths as string[]).length }, { headers: PRIVATE_HEADERS });
  } catch (error) {
    return errorResponse(error);
  }
}
