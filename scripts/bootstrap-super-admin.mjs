import "dotenv/config";
import { createJiti } from "jiti";
import { fileURLToPath } from "node:url";

// Credentials are read from the invoking environment only. Do not put them in
// this file, .env.example, CI logs, or application startup configuration.
const email = process.env.CEASIUN_SUPER_ADMIN_EMAIL?.trim().toLowerCase();
const password = process.env.CEASIUN_SUPER_ADMIN_PASSWORD;
if (!email || !password) {
    throw new Error(
        "Set CEASIUN_SUPER_ADMIN_EMAIL and CEASIUN_SUPER_ADMIN_PASSWORD for this one-time command.",
    );
}
if (password.length < 8 || password.length > 128) {
    throw new Error("The bootstrap password must be 8–128 characters.");
}
const jiti = createJiti(import.meta.url, {
    alias: { "@": fileURLToPath(new URL("../src", import.meta.url)) },
});
const [{ default: auth }, { prisma }, passwordPolicy] = await Promise.all([
    jiti.import("../src/lib/auth.ts"),
    jiti.import("../src/lib/prisma.ts"),
    jiti.import("../src/lib/password-policy.ts"),
]);

async function bootstrap() {
    try {
        let user = await prisma.user.findFirst({
            where: { email: { equals: email, mode: "insensitive" } },
            select: {
                id: true,
                email: true,
                name: true,
                role: true,
                isBootstrapAdmin: true,
                emailVerified: true,
                twoFactorEnabled: true,
                isActive: true,
            },
        });
        const existingSuperAdmin = await prisma.user.findFirst({
            where: {
                OR: [{ isBootstrapAdmin: true }, { role: "Super Admin" }],
            },
            select: { id: true, email: true },
        });
        if (existingSuperAdmin && existingSuperAdmin.id !== user?.id) {
            throw new Error(
                "A different Super Admin already exists. No account was changed.",
            );
        }

        if (
            user?.role === "admin" &&
            user.isBootstrapAdmin &&
            user.emailVerified &&
            user.isActive &&
            user.twoFactorEnabled
        ) {
            await prisma.user.updateMany({
                where: { id: user.id, mustChangePassword: true },
                data: { mustChangePassword: false },
            });
            process.stdout.write(
                "Super Admin is ready. The forced password-change flag is cleared.\n",
            );
            return;
        }

        if (!user) {
            if (!passwordPolicy.isPasswordPolicySatisfied(password)) {
                throw new Error(passwordPolicy.PASSWORD_POLICY_ERROR);
            }
            const created = await auth.api.signUpEmail({
                body: {
                    name: "Hammad Hanif",
                    email,
                    password,
                    rememberMe: false,
                },
            });
            user = await prisma.user.update({
                where: { id: created.user.id },
                data: {
                    name: "Hammad Hanif",
                    emailVerified: true,
                    role: "admin",
                    isBootstrapAdmin: true,
                    isActive: true,
                    mustChangePassword: false,
                },
                select: {
                    id: true,
                    email: true,
                    name: true,
                    role: true,
                    isBootstrapAdmin: true,
                    emailVerified: true,
                    twoFactorEnabled: true,
                    isActive: true,
                },
            });
        } else if (!user.emailVerified) {
            throw new Error(
                "An unverified account already uses the bootstrap email. Verify it through User Management before bootstrapping; no account data was changed.",
            );
        }

        // Validate the supplied password against Better Auth without ever
        // replacing an existing password.
        let enabledTwoFactorNow = false;
        if (!user.twoFactorEnabled) {
            const signIn = await auth.api.signInEmail({
                body: { email, password, rememberMe: false },
                returnHeaders: true,
            });
            if (!signIn.response.token)
                throw new Error(
                    "Better Auth did not return a temporary session for 2FA enrollment.",
                );
            const setCookies = signIn.headers.getSetCookie();
            const cookie = setCookies
                .map((value) => value.split(";", 1)[0])
                .join("; ");
            if (!cookie)
                throw new Error(
                    "Better Auth did not issue a temporary session cookie for 2FA enrollment.",
                );
            await auth.api.enableTwoFactor({
                body: { password, method: "otp" },
                headers: new Headers({ cookie }),
            });
            enabledTwoFactorNow = true;
        }

        await prisma.user.update({
            where: { id: user.id },
            data: {
                name: "Hammad Hanif",
                emailVerified: true,
                role: "admin",
                isBootstrapAdmin: true,
                isActive: true,
                mustChangePassword: false,
            },
        });
        if (enabledTwoFactorNow) {
            await prisma.session.deleteMany({ where: { userId: user.id } });
        }
        process.stdout.write(
            "Super Admin bootstrap complete. Existing passwords are preserved; no forced first-login password change is required.\n",
        );
    } finally {
        await prisma.$disconnect();
    }
}

await bootstrap();
