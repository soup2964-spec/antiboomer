/**
 * Supabase Edge Function: synthflow-notify
 * Public webhook → validates payload → sends HTML email via Resend.
 *
 * Secrets: RESEND_API_KEY (set via `supabase secrets set`)
 *
 * Disable JWT verification for this function in supabase/config.toml:
 *   [functions.synthflow-notify]
 *   verify_jwt = false
 */

import "jsr:@supabase/functions-js/edge-runtime.d.ts";

const RESEND_API_URL = "https://api.resend.com/emails";

/** Update this to your verified sender in Resend */
const FROM_EMAIL = "notifications@yourdomain.com";

type WebhookPayload = {
  first_name?: unknown;
  phone?: unknown;
  reason?: unknown;
  owner_email?: unknown;
};

function corsHeaders(): HeadersInit {
  return {
    "Access-Control-Allow-Origin": "*",
    "Access-Control-Allow-Methods": "POST, OPTIONS",
    "Access-Control-Allow-Headers":
      "authorization, x-client-info, apikey, content-type",
    "Access-Control-Max-Age": "86400",
  };
}

function jsonResponse(
  body: Record<string, unknown>,
  status: number,
): Response {
  return new Response(JSON.stringify(body), {
    status,
    headers: {
      ...corsHeaders(),
      "Content-Type": "application/json; charset=utf-8",
    },
  });
}

function isNonEmptyString(v: unknown): v is string {
  return typeof v === "string" && v.trim().length > 0;
}

function escapeHtml(s: string): string {
  return s
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

Deno.serve(async (req: Request) => {
  if (req.method === "OPTIONS") {
    return new Response(null, { status: 204, headers: corsHeaders() });
  }

  if (req.method !== "POST") {
    return jsonResponse({ error: "Method not allowed" }, 405);
  }

  let data: WebhookPayload;
  try {
    data = (await req.json()) as WebhookPayload;
  } catch {
    return jsonResponse({ error: "Invalid JSON body" }, 400);
  }

  const { first_name, phone, reason, owner_email } = data;

  if (
    !isNonEmptyString(first_name) ||
    !isNonEmptyString(phone) ||
    !isNonEmptyString(reason) ||
    !isNonEmptyString(owner_email)
  ) {
    return jsonResponse(
      {
        error: "Bad Request",
        message:
          "Missing or empty required fields: first_name, phone, reason, owner_email",
      },
      400,
    );
  }

  const apiKey = Deno.env.get("RESEND_API_KEY");
  if (!apiKey) {
    console.error("RESEND_API_KEY is not configured");
    return jsonResponse({ error: "Server misconfigured" }, 500);
  }

  const subject = `New Appointment Request: ${first_name.trim()}`;
  const safeName = escapeHtml(first_name.trim());
  const safePhone = escapeHtml(phone.trim());
  const safeReason = escapeHtml(reason.trim());
  const toEmail = owner_email.trim();

  const html = `<!DOCTYPE html>
<html lang="en">
<head><meta charset="utf-8"><meta name="viewport" content="width=device-width"></head>
<body style="font-family:system-ui,-apple-system,Segoe UI,Roboto,sans-serif;line-height:1.5;color:#111;max-width:560px;margin:24px;">
  <h1 style="font-size:18px;margin:0 0 16px;">New appointment request</h1>
  <table style="width:100%;border-collapse:collapse;">
    <tr><td style="padding:8px 0;border-bottom:1px solid #eee;font-weight:600;width:120px;">Name</td><td style="padding:8px 0;border-bottom:1px solid #eee;">${safeName}</td></tr>
    <tr><td style="padding:8px 0;border-bottom:1px solid #eee;font-weight:600;">Phone</td><td style="padding:8px 0;border-bottom:1px solid #eee;">${safePhone}</td></tr>
    <tr><td style="padding:8px 0;vertical-align:top;font-weight:600;">Reason</td><td style="padding:8px 0;">${safeReason}</td></tr>
  </table>
</body>
</html>`;

  const resendRes = await fetch(RESEND_API_URL, {
    method: "POST",
    headers: {
      Authorization: `Bearer ${apiKey}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      from: FROM_EMAIL,
      to: [toEmail],
      subject,
      html,
    }),
  });

  if (!resendRes.ok) {
    const errText = await resendRes.text().catch(() => "");
    console.error("Resend error:", resendRes.status, errText);
    return jsonResponse(
      {
        error: "Failed to send email",
        detail: errText.slice(0, 500),
      },
      502,
    );
  }

  return jsonResponse({ ok: true, message: "Notification sent" }, 200);
});
