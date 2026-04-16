import { auth, currentUser } from "@clerk/nextjs/server";
import { NextResponse } from "next/server";
import { assembleOutreachEmailBodies } from "@/app/lib/emailConnections/assembleOutreachEmail";
import { getSupabaseAdmin } from "@/app/lib/supabase/admin";
import {
  isMissingPhysicalAddressColumnError,
  selectPublicEmailConnectionColumns,
  selectPublicEmailConnectionColumnsBase,
} from "@/app/lib/emailConnections/dbColumns";
import { emailHasSubscriptionFullAccess } from "@/app/lib/subscriptionFullAccess";

const SAMPLE_BODY = `Hi Alex,

This is a sample message body. Your real template is merged when you send.`;

/**
 * Preview CAN-SPAM footer + unsubscribe block for the campaign UI (signed-in, own connections only).
 */
export async function GET(request: Request) {
  const { userId } = await auth();
  if (!userId) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const url = new URL(request.url);
  const connectionId = url.searchParams.get("connectionId")?.trim();
  if (!connectionId) {
    return NextResponse.json({ error: "connectionId is required" }, { status: 400 });
  }

  const supabase = getSupabaseAdmin();
  if (!supabase) {
    return NextResponse.json(
      { error: "Server misconfigured: missing Supabase service role" },
      { status: 503 },
    );
  }

  let { data: row, error } = await supabase
    .from("email_connections")
    .select(selectPublicEmailConnectionColumns())
    .eq("id", connectionId)
    .eq("clerk_user_id", userId)
    .maybeSingle();

  if (error && isMissingPhysicalAddressColumnError(error)) {
    ({ data: row, error } = await supabase
      .from("email_connections")
      .select(selectPublicEmailConnectionColumnsBase())
      .eq("id", connectionId)
      .eq("clerk_user_id", userId)
      .maybeSingle());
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
    console.error("[compliance-preview]", error.message);
    return NextResponse.json({ error: "Database error" }, { status: 500 });
  }
  if (!row) {
    return NextResponse.json({ error: "Not found" }, { status: 404 });
  }

  const r = row as unknown as Record<string, unknown>;
  const email = typeof r.email === "string" ? r.email : "";
  const addr =
    r.physical_address && typeof r.physical_address === "string"
      ? r.physical_address.trim()
      : "";

  const accountUser = await currentUser();
  const signInEmail = accountUser?.primaryEmailAddress?.emailAddress?.trim() ?? "";
  const ownerPostalOmit = emailHasSubscriptionFullAccess(signInEmail);

  if (!addr && !ownerPostalOmit) {
    return NextResponse.json({
      hasAddress: false,
      message: "Add a postal address on Connected Emails to include a CAN-SPAM compliant footer.",
    });
  }

  try {
    const assembled = assembleOutreachEmailBodies({
      templateBodyPlain: SAMPLE_BODY,
      physicalAddress: addr,
      omitPostalAddress: ownerPostalOmit && !addr,
      connectionId,
      recipientEmail: "recipient@example.com",
      fromEmail: email,
    });
    return NextResponse.json({
      hasAddress: true,
      postalOmitted: ownerPostalOmit && !addr,
      text: assembled.text,
      html: assembled.html,
    });
  } catch (e) {
    const msg = e instanceof Error ? e.message : "Could not build preview";
    return NextResponse.json({
      hasAddress: true,
      error: msg,
      hint:
        "Set OUTREACH_UNSUBSCRIBE_SECRET and NEXT_PUBLIC_APP_URL (see .env.example) so unsubscribe links can be generated.",
    });
  }
}
