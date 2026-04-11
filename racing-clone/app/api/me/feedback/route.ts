import { auth, currentUser } from "@clerk/nextjs/server";
import { NextResponse } from "next/server";
import {
  getFeedbackInboxEmail,
  isFeedbackSmtpConfigured,
  sendFeedbackEmail,
} from "@/app/lib/feedback/sendFeedbackEmail";

export async function POST(request: Request) {
  const { userId } = await auth();
  if (!userId) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const inbox = getFeedbackInboxEmail();
  if (!inbox || !isFeedbackSmtpConfigured()) {
    return NextResponse.json(
      {
        error:
          "Feedback email is not configured on the server. Set FEEDBACK_INBOX_EMAIL and FEEDBACK_SMTP_* (see .env.example).",
      },
      { status: 503 },
    );
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON" }, { status: 400 });
  }

  if (!body || typeof body !== "object") {
    return NextResponse.json({ error: "Invalid body" }, { status: 400 });
  }

  const message = (body as { message?: unknown }).message;
  if (typeof message !== "string") {
    return NextResponse.json({ error: "message is required" }, { status: 400 });
  }

  const trimmed = message.trim();
  if (trimmed.length < 10) {
    return NextResponse.json(
      { error: "Please write at least 10 characters." },
      { status: 400 },
    );
  }
  if (trimmed.length > 12000) {
    return NextResponse.json({ error: "Message is too long." }, { status: 400 });
  }

  const user = await currentUser();
  const primary = user?.primaryEmailAddress?.emailAddress;
  const fallback = user?.emailAddresses?.[0]?.emailAddress;
  const userEmail = primary || fallback || "";
  const name =
    [user?.firstName, user?.lastName].filter(Boolean).join(" ").trim() || "User";

  const text = [
    `From: ${name}${userEmail ? ` <${userEmail}>` : ""}`,
    `Clerk user id: ${userId}`,
    "",
    trimmed,
  ].join("\n");

  try {
    await sendFeedbackEmail({
      to: inbox,
      subject: `[Sponsorfi feedback] ${name}`,
      text,
      ...(userEmail ? { replyTo: userEmail } : {}),
    });
  } catch (e) {
    console.error("[feedback POST]", e);
    return NextResponse.json(
      { error: "Failed to send feedback. Try again in a moment." },
      { status: 500 },
    );
  }

  return NextResponse.json({ ok: true });
}
