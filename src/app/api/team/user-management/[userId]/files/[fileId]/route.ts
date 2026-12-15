import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getUserManagementActor } from "@/lib/team-user-management";
import { decryptPrivateBytes } from "@/lib/private-user-data";
import { isProtectedSuperAdmin } from "@/lib/team-user-management";
import {
    deletePrivateUserFile,
    readPrivateUserFile,
} from "@/lib/private-user-files.server";

type Context = { params: Promise<{ userId: string; fileId: string }> };

export async function GET(_request: NextRequest, { params }: Context) {
    const actor = await getUserManagementActor();
    if (!actor)
        return NextResponse.json({ error: "Not found" }, { status: 404 });
    const { userId, fileId } = await params;
    const file = await prisma.privateUserFile.findFirst({
        where: { id: fileId, userId },
    });
    if (!file)
        return NextResponse.json({ error: "File not found." }, { status: 404 });
    const contents = file.objectKey
        ? await readPrivateUserFile(file.objectKey)
        : file.contents
          ? decryptPrivateBytes(file.contents)
          : null;
    if (!contents)
        return NextResponse.json(
            { error: "File contents not found." },
            { status: 404 },
        );
    return new NextResponse(contents, {
        headers: {
            "Content-Type": file.contentType,
            "Content-Length": String(file.sizeBytes),
            "Content-Disposition": `${file.contentType.startsWith("image/") ? "inline" : "attachment"}; filename*=UTF-8''${encodeURIComponent(file.fileName.replace(/[\r\n"\\/]/g, "_"))}`,
            "Cache-Control": "private, no-store",
            "X-Content-Type-Options": "nosniff",
        },
    });
}

export async function DELETE(_request: NextRequest, { params }: Context) {
    const actor = await getUserManagementActor();
    if (!actor)
        return NextResponse.json({ error: "Not found" }, { status: 404 });
    const { userId, fileId } = await params;
    const target = await prisma.user.findUnique({
        where: { id: userId },
        select: { id: true, email: true, isBootstrapAdmin: true },
    });
    if (!target)
        return NextResponse.json({ error: "User not found." }, { status: 404 });
    if (isProtectedSuperAdmin(target))
        return NextResponse.json(
            {
                error: "Files for the protected Super Admin cannot be changed here.",
            },
            { status: 403 },
        );
    const file = await prisma.privateUserFile.findFirst({
        where: { id: fileId, userId },
        select: { id: true, kind: true, objectKey: true },
    });
    if (!file)
        return NextResponse.json({ error: "File not found." }, { status: 404 });
    await prisma.$transaction([
        prisma.privateUserFile.delete({ where: { id: fileId } }),
        prisma.userAuditLog.create({
            data: {
                actorId: actor.id,
                targetUserId: userId,
                action: "account.file_removed",
                summary: `Removed private ${file.kind === "identityFront" || file.kind === "identityBack" ? "identity document" : file.kind === "resumeFile" ? "resume file" : "profile photo"}.`,
            },
        }),
    ]);
    if (file.objectKey)
        await deletePrivateUserFile(file.objectKey).catch(() => undefined);
    return NextResponse.json({ ok: true });
}
