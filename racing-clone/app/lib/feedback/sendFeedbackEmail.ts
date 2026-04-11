import nodemailer from "nodemailer";

/** Where in-app feedback messages are delivered (server-only). */
export function getFeedbackInboxEmail(): string | null {
  const v =
    process.env.FEEDBACK_INBOX_EMAIL?.trim() ||
    process.env.NEXT_PUBLIC_FEEDBACK_EMAIL?.trim() ||
    process.env.NEXT_PUBLIC_CONTACT_EMAIL?.trim();
  return v || null;
}

export function isFeedbackSmtpConfigured(): boolean {
  return Boolean(
    process.env.FEEDBACK_SMTP_HOST?.trim() &&
      process.env.FEEDBACK_SMTP_USER?.trim() &&
      process.env.FEEDBACK_SMTP_PASS?.trim(),
  );
}

export async function sendFeedbackEmail(opts: {
  to: string;
  subject: string;
  text: string;
  replyTo?: string;
}): Promise<void> {
  const host = process.env.FEEDBACK_SMTP_HOST!.trim();
  const port = Number(process.env.FEEDBACK_SMTP_PORT?.trim() || "587");
  const user = process.env.FEEDBACK_SMTP_USER!.trim();
  const pass = process.env.FEEDBACK_SMTP_PASS!.trim();
  const from = process.env.FEEDBACK_SMTP_FROM?.trim() || user;
  const secure =
    process.env.FEEDBACK_SMTP_SECURE === "1" ||
    process.env.FEEDBACK_SMTP_SECURE === "true" ||
    port === 465;

  const transport = nodemailer.createTransport({
    host,
    port,
    secure,
    auth: { user, pass },
    ...(port === 587 && !secure ? { requireTLS: true } : {}),
  });

  await transport.sendMail({
    from,
    to: opts.to,
    subject: opts.subject,
    text: opts.text,
    ...(opts.replyTo ? { replyTo: opts.replyTo } : {}),
  });
}
