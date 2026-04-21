import { auth, currentUser } from "@clerk/nextjs/server";
import { NextResponse } from "next/server";
import { encryptAppPassword, hasEncryptionKeyConfigured } from "@/app/lib/emailConnections/crypto";
import { coerceMailPort } from "@/app/lib/emailConnections/mailPort";
import { resolveImapSmtpEndpoints } from "@/app/lib/emailConnections/presets";
import { rowToConnectedAccount, type EmailConnectionRowPublic } from "@/app/lib/emailConnections/row";
import {
  isMissingPhysicalAddressColumnError,
  isMissingWarmupColumnError,
  selectPublicEmailConnectionColumns,
  selectPublicEmailConnectionColumnsBase,
  selectPublicEmailConnectionColumnsPhysicalOnly,
} from "@/app/lib/emailConnections/dbColumns";
import { connectedAccountToWire } from "@/app/lib/emailConnections/publicWire";
import { verifyImapAndSmtp } from "@/app/lib/emailConnections/verifyCredentials";
import { getSupabaseAdmin } from "@/app/lib/supabase/admin";

/** Lists / mutates only rows where `email_connections.clerk_user_id` matches the session (Clerk) user. */
export async function GET() {
  const { userId } = await auth();
  if (!userId) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const supabase = getSupabaseAdmin();
  if (!supabase) {
    return NextResponse.json(
      { error: "Server misconfigured: missing Supabase service role" },
      { status: 503 },
    );
  }

  let { data, error } = await supabase
    .from("email_connections")
    .select(selectPublicEmailConnectionColumns())
    .eq("clerk_user_id", userId)
    .order("updated_at", { ascending: false });

  if (error && isMissingWarmupColumnError(error)) {
    ({ data, error } = await supabase
      .from("email_connections")
      .select(selectPublicEmailConnectionColumnsPhysicalOnly())
      .eq("clerk_user_id", userId)
      .order("updated_at", { ascending: false }));
  }

  if (error && isMissingPhysicalAddressColumnError(error)) {
    ({ data, error } = await supabase
      .from("email_connections")
      .select(selectPublicEmailConnectionColumnsBase())
      .eq("clerk_user_id", userId)
      .order("updated_at", { ascending: false }));
  }

  if (error) {
    if (error.message?.includes("relation") && error.message?.includes("does not exist")) {
      return NextResponse.json(
        {
          error:
            "Database table email_connections is missing. Run supabase/migrations/003_email_connections.sql in your Supabase SQL editor.",
        },
        { status: 503 },
      );
    }
    console.error("[email-connections GET]", error.message);
    return NextResponse.json({ error: "Database error" }, { status: 500 });
  }

  const rows = (Array.isArray(data) ? data : []) as unknown as EmailConnectionRowPublic[];
  const connections = rows.map(rowToConnectedAccount).map(connectedAccountToWire);

  return NextResponse.json({ connections });
}

export async function POST(request: Request) {
  const { userId } = await auth();
  if (!userId) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  if (!hasEncryptionKeyConfigured()) {
    return NextResponse.json(
      {
        error:
          "Server misconfigured: set EMAIL_CONNECTIONS_ENCRYPTION_KEY (32-byte key as base64). Generate: node -e \"console.log(require('crypto').randomBytes(32).toString('base64'))\"",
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

  const b = body as Record<string, unknown>;
  const emailRaw = typeof b.email === "string" ? b.email.trim().toLowerCase() : "";
  const appPassword = typeof b.appPassword === "string" ? b.appPassword : "";
  if (!emailRaw || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(emailRaw)) {
    return NextResponse.json({ error: "Valid email is required" }, { status: 400 });
  }

  const clerkUser = await currentUser();
  const signInEmail =
    typeof clerkUser?.primaryEmailAddress?.emailAddress === "string"
      ? clerkUser.primaryEmailAddress.emailAddress.trim().toLowerCase()
      : "";
  if (signInEmail && emailRaw === signInEmail) {
    return NextResponse.json(
      {
        error:
          "Connect a different mailbox than your Sponsorfi sign-in email. Use the address you send outreach from.",
      },
      { status: 400 },
    );
  }

  if (!appPassword) {
    return NextResponse.json({ error: "Password is required for IMAP and SMTP login" }, { status: 400 });
  }
  const providerHintRaw = typeof b.providerHint === "string" ? b.providerHint.trim().toLowerCase() : "";
  const providerHint =
    providerHintRaw === "google" || providerHintRaw === "microsoft" || providerHintRaw === "other"
      ? providerHintRaw
      : "other";
  const imapHost = typeof b.imapHost === "string" ? b.imapHost.trim() : "";
  const smtpHost = typeof b.smtpHost === "string" ? b.smtpHost.trim() : "";
  const imapPort = coerceMailPort(b.imapPort);
  const smtpPort = coerceMailPort(b.smtpPort);
  const imapSecure = typeof b.imapSecure === "boolean" ? b.imapSecure : true;
  const smtpSecure = typeof b.smtpSecure === "boolean" ? b.smtpSecure : false;

  if (!imapHost || !smtpHost) {
    return NextResponse.json(
      { error: "IMAP host, SMTP host, and valid ports (1–65535) are required" },
      { status: 400 },
    );
  }
  if (imapPort === null || smtpPort === null) {
    return NextResponse.json({ error: "IMAP and SMTP ports must be numbers from 1 to 65535" }, { status: 400 });
  }

  let endpoints;
  try {
    endpoints = resolveImapSmtpEndpoints({
      imap: { host: imapHost, port: imapPort, secure: imapSecure },
      smtp: { host: smtpHost, port: smtpPort, secure: smtpSecure },
    });
  } catch (e) {
    const msg = e instanceof Error ? e.message : "Invalid mail server settings";
    return NextResponse.json({ error: msg }, { status: 400 });
  }

  try {
    await verifyImapAndSmtp(emailRaw, appPassword, endpoints.imap, endpoints.smtp);
  } catch (e) {
    const msg = e instanceof Error ? e.message : "Could not verify inbox";
    return NextResponse.json(
      {
        error: `${msg}. Use the credentials your host expects (often an app-specific password). Check IMAP/SMTP host, port, and SSL options.`,
      },
      { status: 422 },
    );
  }

  let password_ciphertext: string;
  try {
    password_ciphertext = encryptAppPassword(appPassword);
  } catch (e) {
    console.error("[email-connections POST] encrypt", e);
    return NextResponse.json({ error: "Encryption error" }, { status: 500 });
  }

  const supabase = getSupabaseAdmin();
  if (!supabase) {
    return NextResponse.json(
      { error: "Server misconfigured: missing Supabase service role" },
      { status: 503 },
    );
  }

  const { data: existingRow, error: existingErr } = await supabase
    .from("email_connections")
    .select("id, physical_address")
    .eq("clerk_user_id", userId)
    .eq("email", emailRaw)
    .maybeSingle();

  const isNewConnection = !existingRow?.id;

  const insertRow: Record<string, unknown> = {
    clerk_user_id: userId,
    email: emailRaw,
    provider: providerHint === "google" ? "google" : providerHint === "microsoft" ? "microsoft" : "imap",
    imap_host: endpoints.imap.host,
    imap_port: endpoints.imap.port,
    imap_secure: endpoints.imap.secure,
    smtp_host: endpoints.smtp.host,
    smtp_port: endpoints.smtp.port,
    smtp_secure: endpoints.smtp.secure,
    password_ciphertext,
    updated_at: new Date().toISOString(),
  };

  if (
    !existingErr &&
    existingRow != null &&
    typeof existingRow === "object" &&
    "physical_address" in existingRow
  ) {
    const pa = (existingRow as { physical_address?: string | null }).physical_address;
    insertRow.physical_address = pa ?? null;
  }

  if (isNewConnection) {
    insertRow.warmup_enabled = true;
    insertRow.warmup_started_at = new Date().toISOString();
  }

  let { data, error } = await supabase
    .from("email_connections")
    .upsert(insertRow, { onConflict: "clerk_user_id,email" })
    .select(selectPublicEmailConnectionColumns())
    .single();

  if (error && isMissingWarmupColumnError(error)) {
    delete insertRow.warmup_enabled;
    delete insertRow.warmup_started_at;
    ({ data, error } = await supabase
      .from("email_connections")
      .upsert(insertRow, { onConflict: "clerk_user_id,email" })
      .select(selectPublicEmailConnectionColumnsPhysicalOnly())
      .single());
  }

  if (error && isMissingPhysicalAddressColumnError(error)) {
    ({ data, error } = await supabase
      .from("email_connections")
      .upsert(insertRow, { onConflict: "clerk_user_id,email" })
      .select(selectPublicEmailConnectionColumnsBase())
      .single());
  }

  if (error) {
    if (error.message?.includes("relation") && error.message?.includes("does not exist")) {
      return NextResponse.json(
        {
          error:
            "Database table email_connections is missing. Run supabase/migrations/003_email_connections.sql in your Supabase SQL editor.",
        },
        { status: 503 },
      );
    }
    console.error("[email-connections POST]", error.message);
    return NextResponse.json({ error: "Database error" }, { status: 500 });
  }

  const row = data as unknown as EmailConnectionRowPublic;
  const account = rowToConnectedAccount(row);
  return NextResponse.json({
    connection: connectedAccountToWire(account),
  });
}
