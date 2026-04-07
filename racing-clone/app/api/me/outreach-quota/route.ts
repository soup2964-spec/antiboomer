import { auth } from "@clerk/nextjs/server";
import { NextResponse } from "next/server";
import { getSupabaseAdmin } from "@/app/lib/supabase/admin";
import { getOutreachQuotaForUser } from "@/app/lib/outreach/quotaDb";

export async function GET() {
  const { userId } = await auth();
  if (!userId) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const supabase = getSupabaseAdmin();
  if (!supabase) {
    return NextResponse.json(
      { error: "Server misconfigured: missing Supabase service role" },
      { status: 503 },
    );
  }

  try {
    const quota = await getOutreachQuotaForUser(supabase, userId);
    return NextResponse.json(quota);
  } catch (error) {
    const message = error instanceof Error ? error.message : "Database error";
    if (message.includes("relation") && message.includes("does not exist")) {
      return NextResponse.json(
        {
          error:
            "Database table user_outreach_daily_sends is missing. Run supabase/migrations/007_user_outreach_campaigns.sql.",
        },
        { status: 503 },
      );
    }
    console.error("[outreach-quota GET]", message);
    return NextResponse.json({ error: "Database error" }, { status: 500 });
  }
}
