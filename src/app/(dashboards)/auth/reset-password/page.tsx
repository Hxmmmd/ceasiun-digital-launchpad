/* eslint react-refresh/only-export-components: off -- Next page metadata is a framework export. */
import type { Metadata } from "next";
import ResetPasswordForm from "./ResetPasswordForm";
import { prisma } from "@/lib/prisma";

export const metadata: Metadata = {
    title: "Reset your password | Ceasiun",
    referrer: "no-referrer",
};

type PageProps = {
    searchParams: Promise<Record<string, string | string[] | undefined>>;
};

export default async function ResetPasswordPage({ searchParams }: PageProps) {
    const query = await searchParams;
    const rawToken = query.token;
    const hasError = query.error !== undefined;
    const token =
        typeof rawToken === "string" && rawToken.length <= 128
            ? rawToken
            : null;

    let verifiedToken: string | null = null;
    if (token && !hasError) {
        try {
            const verification = await prisma.verification.findFirst({
                where: {
                    identifier: `reset-password:${token}`,
                    expiresAt: { gt: new Date() },
                },
                select: { value: true },
            });
            if (verification) {
                const user = await prisma.user.findUnique({
                    where: { id: verification.value },
                    select: { id: true },
                });
                if (user) verifiedToken = token;
            }
        } catch {
            console.error("Could not verify a password reset link.");
        }
    }

    return (
        <ResetPasswordForm
            token={verifiedToken}
            invalidLink={Boolean(token && !verifiedToken) || hasError}
        />
    );
}
