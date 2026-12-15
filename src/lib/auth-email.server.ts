import "server-only";

type AuthEmail = {
    to: string;
    subject: string;
    heading: string;
    body: string;
    otp?: string;
    expirationMinutes?: number;
    actionUrl?: string;
    actionLabel?: string;
};

function escapeHtml(value: string) {
    return value.replace(
        /[&<>"']/g,
        (character) =>
            ({
                "&": "&amp;",
                "<": "&lt;",
                ">": "&gt;",
                '"': "&quot;",
                "'": "&#39;",
            })[character]!,
    );
}

/** Resend's HTTPS API is available in both Node.js and Workers runtimes. */
export async function sendAuthEmail(message: AuthEmail) {
    // Prefer the standard key name so local `.env.local` can override a stale
    // legacy RESEND_API value without rewriting the shared `.env` file.
    const apiKey = process.env.RESEND_API_KEY || process.env.RESEND_API;
    const from = process.env.RESEND_FROM_EMAIL;
    const authTemplateId = process.env.RESEND_AUTH_TEMPLATE_ID;
    const resetTemplateId = process.env.RESEND_RESET_TEMPLATE_ID;
    if (!apiKey || !from) {
        throw new Error("Authentication email delivery is not configured.");
    }
    if (message.otp && !authTemplateId) {
        throw new Error(
            "The Resend authentication email template is not configured.",
        );
    }
    if (message.actionUrl && !resetTemplateId) {
        throw new Error(
            "The Resend password-reset email template is not configured.",
        );
    }

    const safeHeading = escapeHtml(message.heading);
    const safeBody = escapeHtml(message.body);
    const code = message.otp
        ? `<p style="font-size:32px;font-weight:700;letter-spacing:8px">${escapeHtml(message.otp)}</p><p>This code expires in ${message.expirationMinutes ?? 5} minutes.</p>`
        : "";
    const action = message.actionUrl
        ? `<p style="margin:28px 0"><a href="${escapeHtml(message.actionUrl)}" style="display:inline-block;padding:13px 20px;border-radius:8px;background:#39c9bd;color:#031313;font-weight:700;text-decoration:none">${escapeHtml(message.actionLabel ?? "Continue")}</a></p>`
        : "";
    const html = `<main style="font-family:Arial,sans-serif;color:#172033;max-width:560px;margin:auto"><p style="font-weight:700;color:#059b86">CEASIUN</p><h1>${safeHeading}</h1><p>${safeBody}</p>${code}${action}<p style="color:#687386;font-size:13px">If you did not request this, you can ignore this email. Never share a sign-in code with anyone.</p></main>`;
    const text = [
        `CEASIUN — ${message.heading}`,
        message.body,
        message.otp
            ? `Code: ${message.otp} (expires in ${message.expirationMinutes ?? 5} minutes)`
            : "",
        message.actionUrl
            ? `${message.actionLabel ?? "Continue"}: ${message.actionUrl}`
            : "",
        "If you did not request this, ignore this email. Never share a sign-in code with anyone.",
    ]
        .filter(Boolean)
        .join("\n\n");

    const emailBody = message.otp
        ? {
              from,
              to: [message.to],
              template: {
                  id: authTemplateId!,
                  variables: { OTP: message.otp },
              },
          }
        : message.actionUrl
          ? {
                from,
                to: [message.to],
                template: {
                    id: resetTemplateId!,
                    variables: { RESET_URL: message.actionUrl },
                },
            }
          : {
                from,
                to: [message.to],
                subject: message.subject,
                html,
                text,
            };

    const response = await fetch("https://api.resend.com/emails", {
        method: "POST",
        headers: {
            Authorization: `Bearer ${apiKey}`,
            "Content-Type": "application/json",
        },
        body: JSON.stringify(emailBody),
    });
    if (!response.ok) {
        // Avoid logging provider response bodies or any message contents.
        throw new Error(
            `Authentication email delivery failed (${response.status}).`,
        );
    }
}
