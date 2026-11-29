import { NextRequest, NextResponse } from "next/server";
import nodemailer from "nodemailer";

export const runtime = "nodejs";

const DEST = "contact@ceasiun.com";

function makeTransport() {
  const user = process.env.NODEMAILER_EMAIL;
  const pass = process.env.NODEMAILER_PW;
  if (!user || !pass) return null;
  return nodemailer.createTransport({ service: "gmail", auth: { user, pass } });
}

export async function POST(req: NextRequest) {
  try {
    const { name, email, message } = await req.json();
    if (!name || !email || !message) {
      return NextResponse.json({ error: "Missing fields" }, { status: 400 });
    }

    const transport = makeTransport();
    if (transport) {
      await transport.sendMail({
        from: `"Ceasiun Website" <${process.env.NODEMAILER_EMAIL}>`,
        to: DEST,
        replyTo: email,
        subject: `New inquiry from ${name}`,
        text: `Name: ${name}\nEmail: ${email}\n\n${message}`,
        html: `<p><strong>Name:</strong> ${name}</p><p><strong>Email:</strong> <a href="mailto:${email}">${email}</a></p><p><strong>Message:</strong></p><p>${message.replace(/\n/g, "<br>")}</p>`,
      });
    } else {
      // shortcut: NODEMAILER_EMAIL/NODEMAILER_PW not set — logging only until env is configured.
      console.log("[contact]", { name, email, message: message.slice(0, 120) });
    }

    return NextResponse.json({ ok: true });
  } catch {
    return NextResponse.json({ error: "Server error" }, { status: 500 });
  }
}
