import { currentUser, auth, clerkClient } from "@clerk/nextjs/server";
import { NextResponse } from "next/server";
import { getSupabaseAdmin } from "@/app/lib/supabase/admin";
import { sendCampaignNow } from "@/app/lib/outreach/sendCampaignNow";
import { normalizeCampaignPayload } from "@/app/lib/validators/campaignOutreach";
import { timingSafeEqualUtf8 } from "@/app/lib/security/timingSafeEqualUtf8";

/** Cron may process many campaigns; allow staggered sends to finish within one invocation. */
export const maxDuration = 300;

type CampaignForDispatch = {
  id: string;
  clerk_user_id: string;
  is_active: boolean;
  payload: unknown;
};

function isInternalDispatchAuthorized(request: Request): boolean {
  const expectedDispatch = process.env.OUTREACH_DISPATCH_SECRET?.trim() || "";
  const expectedCron = process.env.CRON_SECRET?.trim() || "";
  if (!expectedDispatch && !expectedCron) return false;
  const incoming =
    request.headers.get("x-outreach-dispatch-secret")?.trim() ||
    request.headers.get("authorization")?.replace(/^Bearer\s+/i, "").trim() ||
    "";
  if (!incoming) return false;
  if (expectedDispatch && timingSafeEqualUtf8(incoming, expectedDispatch)) {
    // #region agent log
    fetch("http://127.0.0.1:7699/ingest/f912ed9f-67a4-46ed-bdb3-ccf989ccec9b",{method:"POST",headers:{"Content-Type":"application/json","X-Debug-Session-Id":"474b4b"},body:JSON.stringify({sessionId:"474b4b",runId:"sec-audit-1",hypothesisId:"H1",location:"app/api/internal/outreach-dispatch/route.ts:isInternalDispatchAuthorized",message:"Internal dispatch auth accepted via OUTREACH_DISPATCH_SECRET",data:{hasDispatchSecret:Boolean(expectedDispatch),hasCronSecret:Boolean(expectedCron),hasIncomingHeader:Boolean(incoming)},timestamp:Date.now()})}).catch(()=>{});
    // #endregion
    return true;
  }
  if (expectedCron && timingSafeEqualUtf8(incoming, expectedCron)) {
    // #region agent log
    fetch("http://127.0.0.1:7699/ingest/f912ed9f-67a4-46ed-bdb3-ccf989ccec9b",{method:"POST",headers:{"Content-Type":"application/json","X-Debug-Session-Id":"474b4b"},body:JSON.stringify({sessionId:"474b4b",runId:"sec-audit-1",hypothesisId:"H1",location:"app/api/internal/outreach-dispatch/route.ts:isInternalDispatchAuthorized",message:"Internal dispatch auth accepted via CRON_SECRET",data:{hasDispatchSecret:Boolean(expectedDispatch),hasCronSecret:Boolean(expectedCron),hasIncomingHeader:Boolean(incoming)},timestamp:Date.now()})}).catch(()=>{});
    // #endregion
    return true;
  }
  // #region agent log
  fetch("http://127.0.0.1:7699/ingest/f912ed9f-67a4-46ed-bdb3-ccf989ccec9b",{method:"POST",headers:{"Content-Type":"application/json","X-Debug-Session-Id":"474b4b"},body:JSON.stringify({sessionId:"474b4b",runId:"sec-audit-1",hypothesisId:"H1",location:"app/api/internal/outreach-dispatch/route.ts:isInternalDispatchAuthorized",message:"Internal dispatch auth rejected",data:{hasDispatchSecret:Boolean(expectedDispatch),hasCronSecret:Boolean(expectedCron),hasIncomingHeader:Boolean(incoming)},timestamp:Date.now()})}).catch(()=>{});
  // #endregion
  return false;
}

async function runDispatch(request: Request, body: unknown) {
  const supabase = getSupabaseAdmin();
  if (!supabase) {
    return NextResponse.json(
      { error: "Server misconfigured: missing Supabase service role" },
      { status: 503 },
    );
  }

  let mode: "internal" | "user" = "internal";
  let runForUserId: string | null = null;
  if (isInternalDispatchAuthorized(request)) {
    mode = "internal";
  } else {
    const { userId } = await auth();
    if (!userId) {
      return NextResponse.json(
        { error: "Unauthorized. Use Clerk auth or OUTREACH_DISPATCH_SECRET." },
        { status: 401 },
      );
    }
    mode = "user";
    runForUserId = userId;
  }

  const perCampaignLimitRaw =
    body && typeof body === "object" && "perCampaignLimit" in body
      ? (body as { perCampaignLimit?: unknown }).perCampaignLimit
      : undefined;
  const perCampaignLimit =
    typeof perCampaignLimitRaw === "number" && Number.isFinite(perCampaignLimitRaw)
      ? Math.max(1, Math.min(200, Math.trunc(perCampaignLimitRaw)))
      : mode === "internal"
        ? 1
        : 10;
  const maxCampaignsRaw =
    body && typeof body === "object" && "maxCampaigns" in body
      ? (body as { maxCampaigns?: unknown }).maxCampaigns
      : undefined;
  const maxCampaigns =
    typeof maxCampaignsRaw === "number" && Number.isFinite(maxCampaignsRaw)
      ? Math.max(1, Math.min(500, Math.trunc(maxCampaignsRaw)))
      : 50;

  let query = supabase
    .from("user_outreach_campaigns")
    /** `payload` required: `outreachLive` and send progress live in JSON. */
    .select("id, clerk_user_id, is_active, payload")
    .eq("is_active", true)
    .order("updated_at", { ascending: true })
    .limit(maxCampaigns);
  if (mode === "user" && runForUserId) {
    query = query.eq("clerk_user_id", runForUserId);
  }
  const { data, error } = await query;
  if (error) {
    return NextResponse.json({ error: "Database error" }, { status: 500 });
  }

  const rows = (data ?? []) as CampaignForDispatch[];
  const campaigns = rows.filter((row) => {
    if (!row.is_active) return false;
    const payload = normalizeCampaignPayload(row.payload);
    return payload.outreachLive === true;
  });
  const actorUser = mode === "user" ? await currentUser() : null;
  const actorEmailLocal =
    actorUser?.primaryEmailAddress?.emailAddress?.trim()?.split("@")[0]?.trim() || "";
  const actorName =
    actorUser?.fullName?.trim() ||
    [actorUser?.firstName?.trim(), actorUser?.lastName?.trim()].filter(Boolean).join(" ").trim() ||
    actorEmailLocal ||
    "there";

  const senderCache = new Map<string, { displayName: string; primaryEmail?: string }>();
  const results: Array<{
    campaignId: string;
    clerkUserId: string;
    ok: boolean;
    sent?: number;
    failed?: number;
    skippedSuppressed?: number;
    skippedNoEmail?: number;
    /** Verified-safe recipients in selected lists (after dedupe). */
    candidates?: number;
    /** Max sends this run attempted (cron GET = 1 per campaign when quota allows). */
    attemptedCap?: number;
    /** First SMTP / quota errors (capped) when sent is 0. */
    failures?: Array<{ email: string; reason: string }>;
    error?: string;
    status?: number;
  }> = [];

  for (const campaign of campaigns) {
    let senderDisplayName = mode === "user" ? actorName : "there";
    let clerkPrimaryEmailForSend: string | undefined;
    if (mode === "user") {
      clerkPrimaryEmailForSend =
        actorUser?.primaryEmailAddress?.emailAddress?.trim() || undefined;
    } else if (mode === "internal") {
      const cached = senderCache.get(campaign.clerk_user_id);
      if (cached) {
        senderDisplayName = cached.displayName;
        clerkPrimaryEmailForSend = cached.primaryEmail;
      } else {
        try {
          const client = await clerkClient();
          const owner = await client.users.getUser(campaign.clerk_user_id);
          const ownerEmail = owner.primaryEmailAddress?.emailAddress?.trim() || "";
          senderDisplayName =
            owner.fullName?.trim() ||
            [owner.firstName?.trim(), owner.lastName?.trim()].filter(Boolean).join(" ").trim() ||
            ownerEmail.split("@")[0]?.trim() ||
            "there";
          senderCache.set(campaign.clerk_user_id, {
            displayName: senderDisplayName,
            primaryEmail: ownerEmail || undefined,
          });
          clerkPrimaryEmailForSend = ownerEmail || undefined;
        } catch {
          senderDisplayName = "there";
        }
      }
    }
    const res = await sendCampaignNow({
      supabase,
      clerkUserId: campaign.clerk_user_id,
      campaignId: campaign.id,
      limit: perCampaignLimit,
      senderDisplayName,
      clerkPrimaryEmail: clerkPrimaryEmailForSend ?? null,
    });
    if (res.ok) {
      results.push({
        campaignId: campaign.id,
        clerkUserId: campaign.clerk_user_id,
        ok: true,
        sent: res.sent,
        failed: res.failed,
        skippedSuppressed: res.skippedSuppressed,
        skippedNoEmail: res.skippedNoEmail,
        candidates: res.candidates,
        attemptedCap: res.attemptedCap,
        failures: res.failures.slice(0, 8),
      });
    } else {
      results.push({
        campaignId: campaign.id,
        clerkUserId: campaign.clerk_user_id,
        ok: false,
        error: res.error,
        status: res.status,
      });
    }
  }

  return NextResponse.json({
    ok: true,
    mode,
    campaignsProcessed: campaigns.length,
    perCampaignLimit,
    results,
  });
}

/** Cron/server entrypoint. Body is optional; defaults to perCampaignLimit=1 in internal mode. */
export async function GET(request: Request) {
  return runDispatch(request, {});
}

export async function POST(request: Request) {
  let body: unknown = {};
  try {
    body = await request.json();
  } catch {
    body = {};
  }
  return runDispatch(request, body);
}
