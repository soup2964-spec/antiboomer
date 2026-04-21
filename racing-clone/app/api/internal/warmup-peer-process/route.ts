import { NextResponse } from "next/server";
import { getSupabaseAdmin } from "@/app/lib/supabase/admin";
import { runWarmupPeerRound } from "@/app/lib/warmupPeer/runWarmupPeerRound";
import { timingSafeEqualUtf8 } from "@/app/lib/security/timingSafeEqualUtf8";

export const maxDuration = 300;

function isAuthorized(request: Request): boolean {
  const expectedDispatch = process.env.OUTREACH_DISPATCH_SECRET?.trim() || "";
  const expectedCron = process.env.CRON_SECRET?.trim() || "";
  if (!expectedDispatch && !expectedCron) return false;
  const incoming =
    request.headers.get("x-outreach-dispatch-secret")?.trim() ||
    request.headers.get("x-warmup-peer-secret")?.trim() ||
    request.headers.get("authorization")?.replace(/^Bearer\s+/i, "").trim() ||
    "";
  if (!incoming) return false;
  if (expectedDispatch && timingSafeEqualUtf8(incoming, expectedDispatch)) return true;
  if (expectedCron && timingSafeEqualUtf8(incoming, expectedCron)) return true;
  return false;
}

/**
 * Cron: process warmup partner inbox (open / flag / reply / spam rescue) and send user pings.
 * Same auth style as /api/internal/outreach-dispatch (OUTREACH_DISPATCH_SECRET or CRON_SECRET).
 */
export async function GET(request: Request) {
  if (!isAuthorized(request)) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const supabase = getSupabaseAdmin();
  if (!supabase) {
    return NextResponse.json({ error: "Supabase not configured" }, { status: 503 });
  }

  try {
    const result = await runWarmupPeerRound(supabase);
    return NextResponse.json(result);
  } catch (e) {
    const msg = e instanceof Error ? e.message : String(e);
    console.error("[warmup-peer-process]", msg);
    return NextResponse.json({ ok: false, error: msg }, { status: 500 });
  }
}

export async function POST(request: Request) {
  return GET(request);
}
