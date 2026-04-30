import { NextResponse } from "next/server";
import { getSupabaseAdmin } from "@/app/lib/supabase/admin";
import {
  appendUnpaidPurgeLog,
  deleteClerkUser,
  deleteSupabaseDataForClerkUser,
  isEligibleNeverPaidRow,
  unpaidPurgeGraceMinutes,
  type UserSubscriptionPurgeRow,
} from "@/app/lib/purgeUnpaidUser";
import { emailHasSubscriptionFullAccess } from "@/app/lib/subscriptionFullAccess";
import { clerkClient } from "@clerk/nextjs/server";

function authorizeCron(req: Request): boolean {
  const secret = process.env.CRON_SECRET;
  if (!secret) return false;
  const auth = req.headers.get("authorization");
  const ok = auth === `Bearer ${secret}`;
  // #region agent log
  fetch("http://127.0.0.1:7699/ingest/f912ed9f-67a4-46ed-bdb3-ccf989ccec9b",{method:"POST",headers:{"Content-Type":"application/json","X-Debug-Session-Id":"474b4b"},body:JSON.stringify({sessionId:"474b4b",runId:"sec-audit-1",hypothesisId:"H2",location:"app/api/cron/purge-unpaid-users/route.ts:authorizeCron",message:ok?"Cron auth accepted":"Cron auth rejected",data:{hasCronSecret:Boolean(secret),hasAuthorizationHeader:Boolean(auth)},timestamp:Date.now()})}).catch(()=>{});
  // #endregion
  return ok;
}

async function fetchPrimaryEmail(clerkUserId: string): Promise<string | null> {
  try {
    const client = await clerkClient();
    const user = await client.users.getUser(clerkUserId);
    const primary = user.primaryEmailAddress?.emailAddress;
    if (typeof primary === "string" && primary.length > 0) return primary;
    const first = user.emailAddresses?.[0]?.emailAddress;
    return typeof first === "string" && first.length > 0 ? first : null;
  } catch (e) {
    console.warn("[purge-unpaid-users] clerk getUser", clerkUserId, e);
    return null;
  }
}

/** POST or GET (Vercel Cron uses GET). Protect with CRON_SECRET. */
export async function GET(req: Request) {
  return runPurge(req);
}

export async function POST(req: Request) {
  return runPurge(req);
}

async function runPurge(req: Request) {
  if (!authorizeCron(req)) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const supabase = getSupabaseAdmin();
  if (!supabase) {
    return NextResponse.json({ error: "Supabase not configured" }, { status: 503 });
  }

  const minutes = unpaidPurgeGraceMinutes();
  const cutoffMs = Date.now() - minutes * 60 * 1000;
  const cutoffIso = new Date(cutoffMs).toISOString();

  const { data: candidates, error: qErr } = await supabase
    .from("user_subscription")
    .select(
      "clerk_user_id, trial_started_at, plan_tier, stripe_customer_id, stripe_subscription_id",
    )
    .eq("plan_tier", "free")
    .is("stripe_customer_id", null)
    .is("stripe_subscription_id", null)
    .not("trial_started_at", "is", null)
    .lt("trial_started_at", cutoffIso);

  if (qErr) {
    console.error("[purge-unpaid-users query]", qErr.message);
    return NextResponse.json({ error: "Database error" }, { status: 500 });
  }

  const rows = (candidates ?? []) as UserSubscriptionPurgeRow[];
  let purged = 0;
  const errors: string[] = [];

  for (const row of rows) {
    if (!isEligibleNeverPaidRow(row)) continue;

    const { data: fresh, error: freshErr } = await supabase
      .from("user_subscription")
      .select(
        "clerk_user_id, trial_started_at, plan_tier, stripe_customer_id, stripe_subscription_id",
      )
      .eq("clerk_user_id", row.clerk_user_id)
      .maybeSingle();

    if (freshErr || !fresh) continue;
    const fr = fresh as UserSubscriptionPurgeRow;
    if (!isEligibleNeverPaidRow(fr)) continue;
    if (!fr.trial_started_at || fr.trial_started_at >= cutoffIso) continue;

    const email = await fetchPrimaryEmail(row.clerk_user_id);
    if (emailHasSubscriptionFullAccess(email)) continue;

    try {
      await appendUnpaidPurgeLog({
        clerkUserId: row.clerk_user_id,
        email,
        trialStartedAt: fr.trial_started_at,
      });
      // Clerk first: user + all emails removed from Clerk so they cannot sign in. If this fails, Supabase is unchanged and the next cron can retry.
      await deleteClerkUser(row.clerk_user_id);
      await deleteSupabaseDataForClerkUser(supabase, row.clerk_user_id);
      purged += 1;
    } catch (e) {
      const msg = e instanceof Error ? e.message : String(e);
      console.error("[purge-unpaid-users] failed for", row.clerk_user_id, e);
      errors.push(`${row.clerk_user_id}: ${msg}`);
    }
  }

  return NextResponse.json({
    ok: true,
    graceMinutes: minutes,
    candidates: rows.length,
    purged,
    errors: errors.length ? errors : undefined,
  });
}
