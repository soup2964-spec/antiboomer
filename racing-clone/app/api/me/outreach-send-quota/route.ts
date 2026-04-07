import { auth } from "@clerk/nextjs/server";
import { NextResponse } from "next/server";
import { getSupabaseAdmin } from "@/app/lib/supabase/admin";
import { getOutreachQuotaForUser } from "@/app/lib/outreach/quotaDb";
import { MAX_OUTREACH_SENDS_PER_DAY, utcTodayDateString } from "@/app/lib/outreach/sendQuota";

function tableMissingMessage(msg: string | undefined) {
  return (
    msg?.includes("relation") &&
    (msg?.includes("user_outreach_daily_sends") || msg?.includes("does not exist"))
  );
}

/**
 * Returns today's outreach send usage (UTC). Shared across all campaigns.
 */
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

  try {
    const quota = await getOutreachQuotaForUser(supabase, userId);
    return NextResponse.json({
      ...quota,
      note: `Up to ${MAX_OUTREACH_SENDS_PER_DAY} outreach emails per UTC day, combined across all active campaigns.`,
    });
  } catch (e) {
    const msg = e instanceof Error ? e.message : String(e);
    if (tableMissingMessage(msg)) {
      return NextResponse.json(
        {
          limit: MAX_OUTREACH_SENDS_PER_DAY,
          sentToday: 0,
          remainingToday: MAX_OUTREACH_SENDS_PER_DAY,
          sendDateUtc: utcTodayDateString(),
          warning:
            "Daily send tally table missing; run supabase/migrations/007_user_outreach_campaigns.sql. Usage shown as 0 until migrated.",
        },
        { status: 200 },
      );
    }
    console.error("[outreach-send-quota GET]", msg);
    return NextResponse.json({ error: "Database error" }, { status: 500 });
  }
}
