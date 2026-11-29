import "server-only";
import nodemailer from "nodemailer";

function escapeHtml(value: string) {
    return value.replace(/[&<>"']/g, (character) => ({
        "&": "&amp;",
        "<": "&lt;",
        ">": "&gt;",
        '"': "&quot;",
        "'": "&#39;",
    })[character] ?? character);
}

/** Send Better Auth password resets through the site's existing mail account. */
export async function sendTeamPasswordResetEmail(
    email: string,
    name: string,
    url: string,
) {
    const sender = process.env.NODEMAILER_EMAIL;
    const password = process.env.NODEMAILER_PW;
    if (!sender || !password) {
        console.error("[team-auth] Password reset email delivery is not configured.");
        return;
    }

    const safeName = escapeHtml(name || "Team member");
    const safeUrl = escapeHtml(url);
    const transporter = nodemailer.createTransport({
        service: "gmail",
        auth: { user: sender, pass: password },
    });

    try {
        await transporter.sendMail({
            from: `"Ceasiun Team" <${sender}>`,
            to: email,
            subject: "Reset your Ceasiun Team password",
            text: `Hi ${name || "Team member"},\n\nUse this link to reset your password. It expires in one hour:\n${url}\n\nIf you did not request this, you can ignore this email.`,
            html: `<p>Hi ${safeName},</p><p>Use the link below to reset your Team dashboard password. It expires in one hour.</p><p><a href="${safeUrl}">Reset your password</a></p><p>If you did not request this, you can ignore this email.</p>`,
        });
    } catch (error) {
        // Keep the response generic so password-reset requests cannot be used
        // to distinguish existing Team email addresses.
        console.error("[team-auth] Password reset email delivery failed:", error);
    }
}
