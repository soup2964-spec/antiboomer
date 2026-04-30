import { NextResponse } from "next/server";
import { getSupabaseAdmin } from "@/app/lib/supabase/admin";
import { verifyUnsubscribeToken } from "@/app/lib/emailConnections/unsubscribeToken";

/**
 * One-click unsubscribe (GET). CAN-SPAM: honor opt-out without requiring login.
 */
export async function GET(request: Request) {
  const url = new URL(request.url);
  const token = url.searchParams.get("token")?.trim();
  // #region agent log
  fetch("http://127.0.0.1:7699/ingest/f912ed9f-67a4-46ed-bdb3-ccf989ccec9b",{method:"POST",headers:{"Content-Type":"application/json","X-Debug-Session-Id":"474b4b"},body:JSON.stringify({sessionId:"474b4b",runId:"sec-audit-1",hypothesisId:"H3",location:"app/api/unsubscribe/route.ts:GET",message:"Unsubscribe endpoint invoked",data:{hasToken:Boolean(token),tokenLength:token?.length??0},timestamp:Date.now()})}).catch(()=>{});
  // #endregion
  if (!token) {
    return new NextResponse("Missing token.", { status: 400, headers: { "Content-Type": "text/plain; charset=utf-8" } });
  }

  const payload = verifyUnsubscribeToken(token);
  if (!payload) {
    return new NextResponse(
      "This unsubscribe link is invalid or has expired. If you still receive mail, reply asking to be removed.",
      { status: 400, headers: { "Content-Type": "text/plain; charset=utf-8" } },
    );
  }

  const supabase = getSupabaseAdmin();
  if (!supabase) {
    return new NextResponse("Service temporarily unavailable.", {
      status: 503,
      headers: { "Content-Type": "text/plain; charset=utf-8" },
    });
  }

  const { data: conn, error: fetchErr } = await supabase
    .from("email_connections")
    .select("id, clerk_user_id")
    .eq("id", payload.connectionId)
    .maybeSingle();

  if (fetchErr) {
    console.error("[unsubscribe] fetch connection", fetchErr.message);
    return new NextResponse("Something went wrong.", {
      status: 500,
      headers: { "Content-Type": "text/plain; charset=utf-8" },
    });
  }
  if (!conn) {
    return new NextResponse(
      "This sender connection is no longer active. You should no longer receive messages from it.",
      { status: 404, headers: { "Content-Type": "text/plain; charset=utf-8" } },
    );
  }

  const { error: insErr } = await supabase.from("email_outreach_suppressions").upsert(
    {
      clerk_user_id: conn.clerk_user_id,
      connection_id: payload.connectionId,
      recipient_email: payload.email,
    },
    { onConflict: "connection_id,recipient_email" },
  );

  if (insErr) {
    if (insErr.message?.includes("relation") && insErr.message?.includes("does not exist")) {
      return new NextResponse(
        "Unsubscribe storage is not configured. Please contact support.",
        { status: 503, headers: { "Content-Type": "text/plain; charset=utf-8" } },
      );
    }
    console.error("[unsubscribe] upsert", insErr.message);
    return new NextResponse("Something went wrong.", {
      status: 500,
      headers: { "Content-Type": "text/plain; charset=utf-8" },
    });
  }

  const html = `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="utf-8"/>
  <meta name="viewport" content="width=device-width, initial-scale=1"/>
  <title>Unsubscribed</title>
</head>
<body style="font-family:system-ui,sans-serif;max-width:480px;margin:48px auto;padding:0 16px;line-height:1.5;color:#18181b;">
  <h1 style="font-size:1.25rem;">You&apos;re unsubscribed</h1>
  <p>We removed <strong>${escapeHtml(payload.email)}</strong> from future messages sent through this account.</p>
  <p style="color:#52525b;font-size:0.875rem;">If you clicked by mistake, you may still receive a reply if you write to the sender directly.</p>
</body>
</html>`;

  return new NextResponse(html, {
    status: 200,
    headers: { "Content-Type": "text/html; charset=utf-8" },
  });
}

function escapeHtml(s: string): string {
  return s
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}
