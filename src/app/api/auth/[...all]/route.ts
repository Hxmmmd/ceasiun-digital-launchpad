import auth from "@/lib/auth";
import { toNextJsHandler } from "better-auth/next-js";
import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

const handlers = toNextJsHandler(auth);

export async function POST(request: Request) {
    const path = new URL(request.url).pathname;
    if (path.endsWith("/sign-up/email")) {
        return NextResponse.json(
            {
                message:
                    "Public registration is disabled. Ask a Super Admin to provision your account.",
                code: "SIGN_UP_DISABLED",
            },
            { status: 403 },
        );
    }

    if (path.endsWith("/sign-in/email")) {
        try {
            const payload = (await request.clone().json()) as {
                email?: unknown;
            };
            if (typeof payload.email === "string") {
                const user = await prisma.user.findFirst({
                    where: {
                        email: {
                            equals: payload.email.trim(),
                            mode: "insensitive",
                        },
                    },
                    select: { isActive: true },
                });
                if (user && !user.isActive)
                    return NextResponse.json(
                        {
                            message: "Email or password is incorrect.",
                            code: "INVALID_CREDENTIALS",
                        },
                        { status: 401 },
                    );
            }
        } catch {
            // Better Auth handles malformed request bodies and returns its standard error response.
        }
    }
    return handlers.POST(request);
}

export const GET = handlers.GET;
