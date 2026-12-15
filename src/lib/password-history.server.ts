import "server-only";
import auth from "@/lib/auth";
import { prisma } from "@/lib/prisma";

/** Compare a candidate against the active credential and its last 10 prior hashes. */
export async function wasPasswordUsedRecently(
    userId: string,
    candidate: string,
) {
    const [credential, history] = await Promise.all([
        prisma.account.findFirst({
            where: { userId, providerId: "credential" },
            select: { password: true },
        }),
        prisma.userPasswordHistory.findMany({
            where: { userId },
            orderBy: [{ createdAt: "desc" }, { id: "desc" }],
            take: 10,
            select: { passwordHash: true },
        }),
    ]);

    const hashes = [
        ...(credential?.password ? [credential.password] : []),
        ...history.map((entry) => entry.passwordHash),
    ];
    if (!hashes.length) return false;

    const context = await auth.$context;
    for (const hash of hashes) {
        if (await context.password.verify({ hash, password: candidate }))
            return true;
    }
    return false;
}
