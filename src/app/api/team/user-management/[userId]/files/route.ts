import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import {
    deletePrivateUserFile,
    storePrivateUserFile,
} from "@/lib/private-user-files.server";
import {
    getUserManagementActor,
    isProtectedSuperAdmin,
} from "@/lib/team-user-management";

type Context = { params: Promise<{ userId: string }> };
const allowed: Record<string, string[]> = {
    profilePhoto: ["image/jpeg", "image/png", "image/webp"],
    identityFront: ["image/jpeg", "image/png", "image/webp", "application/pdf"],
    identityBack: ["image/jpeg", "image/png", "image/webp", "application/pdf"],
    resumeFile: ["application/pdf"],
};

export async function POST(request: NextRequest, { params }: Context) {
    const actor = await getUserManagementActor();
    if (!actor)
        return NextResponse.json({ error: "Not found" }, { status: 404 });
    const { userId } = await params;
    const user = await prisma.user.findUnique({
        where: { id: userId },
        select: { id: true, email: true, isBootstrapAdmin: true },
    });
    if (!user)
        return NextResponse.json({ error: "User not found." }, { status: 404 });
    if (isProtectedSuperAdmin(user))
        return NextResponse.json(
            {
                error: "Files for the protected Super Admin cannot be changed here.",
            },
            { status: 403 },
        );
    try {
        const form = await request.formData();
        const file = form.get("file");
        const kind = form.get("kind");
        if (
            typeof kind !== "string" ||
            !allowed[kind] ||
            !(file instanceof File)
        )
            return NextResponse.json(
                { error: "Choose a supported private file." },
                { status: 400 },
            );
        if (
            file.size < 1 ||
            file.size > 5 * 1024 * 1024 ||
            !allowed[kind].includes(file.type)
        )
            return NextResponse.json(
                { error: "Use an allowed file type up to 5 MB." },
                { status: 400 },
            );
        const bytes = Buffer.from(await file.arrayBuffer());
        const signatureOk =
            file.type === "image/jpeg"
                ? bytes[0] === 0xff && bytes[1] === 0xd8 && bytes[2] === 0xff
                : file.type === "image/png"
                  ? bytes
                        .subarray(0, 8)
                        .equals(Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]))
                  : file.type === "image/webp"
                    ? bytes.subarray(0, 4).toString() === "RIFF" &&
                      bytes.subarray(8, 12).toString() === "WEBP"
                    : file.type === "application/pdf"
                      ? bytes.subarray(0, 5).toString() === "%PDF-"
                      : false;
        if (!signatureOk)
            return NextResponse.json(
                { error: "The file content does not match its declared type." },
                { status: 400 },
            );
        const safeName =
            file.name.replace(/[\r\n"\\/]/g, "_").slice(0, 120) || "document";
        const objectKey = await storePrivateUserFile({
            userId,
            kind,
            bytes,
            contentType: file.type,
        });
        let oldObjectKey: string | null = null;
        try {
            const result = await prisma.$transaction(async (tx) => {
                const previous = await tx.privateUserFile.findFirst({
                    where: { userId, kind },
                    select: { objectKey: true },
                });
                oldObjectKey = previous?.objectKey ?? null;
                await tx.privateUserFile.deleteMany({
                    where: { userId, kind },
                });
                const saved = await tx.privateUserFile.create({
                    data: {
                        userId,
                        kind,
                        fileName: safeName,
                        contentType: file.type,
                        sizeBytes: file.size,
                        contents: null,
                        objectKey,
                    },
                    select: {
                        id: true,
                        kind: true,
                        fileName: true,
                        contentType: true,
                        sizeBytes: true,
                        createdAt: true,
                    },
                });
                await tx.userAuditLog.create({
                    data: {
                        actorId: actor.id,
                        targetUserId: userId,
                        action: "account.file_updated",
                        summary: `Updated private ${kind === "identityFront" || kind === "identityBack" ? "identity document" : kind === "resumeFile" ? "resume file" : "profile photo"}.`,
                    },
                });
                return saved;
            });
            if (oldObjectKey)
                await deletePrivateUserFile(oldObjectKey).catch(
                    () => undefined,
                );
            return NextResponse.json({ file: result }, { status: 201 });
        } catch (error) {
            await deletePrivateUserFile(objectKey).catch(() => undefined);
            throw error;
        }
    } catch {
        return NextResponse.json(
            { error: "Unable to store the private file securely." },
            { status: 500 },
        );
    }
}
