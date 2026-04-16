import { auth, currentUser } from "@clerk/nextjs/server";
import { NextResponse } from "next/server";
import { getSupabaseAdmin } from "@/app/lib/supabase/admin";
import { sendCampaignNow } from "@/app/lib/outreach/sendCampaignNow";

type RouteParams = { params: Promise<{ id: string }> };

export async function POST(request: Request, ctx: RouteParams) {
  const { userId } = await auth();
  if (!userId) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { id: campaignId } = await ctx.params;
  if (!campaignId) {
    return NextResponse.json({ error: "Missing campaign id" }, { status: 400 });
  }

  let body: unknown = {};
  try {
    body = await request.json();
  } catch {
    body = {};
  }
  const requestedLimitRaw =
    body && typeof body === "object" && "limit" in body
      ? (body as { limit?: unknown }).limit
      : undefined;
  const requestedLimit =
    typeof requestedLimitRaw === "number" && Number.isFinite(requestedLimitRaw)
      ? Math.max(1, Math.min(200, Math.trunc(requestedLimitRaw)))
      : 30;

  const supabase = getSupabaseAdmin();
  if (!supabase) {
    return NextResponse.json(
      { error: "Server misconfigured: missing Supabase service role" },
      { status: 503 },
    );
  }

  const user = await currentUser();
  const emailLocalPart =
    user?.primaryEmailAddress?.emailAddress?.trim()?.split("@")[0]?.trim() || "";
  const senderDisplayName =
    user?.fullName?.trim() ||
    [user?.firstName?.trim(), user?.lastName?.trim()].filter(Boolean).join(" ").trim() ||
    emailLocalPart ||
    "there";

  const result = await sendCampaignNow({
    supabase,
    clerkUserId: userId,
    campaignId,
    limit: requestedLimit,
    senderDisplayName,
    clerkPrimaryEmail: user?.primaryEmailAddress?.emailAddress ?? null,
  });
  if (!result.ok) {
    return NextResponse.json(
      { error: result.error, ...(result.quota ? { quota: result.quota } : {}) },
      { status: result.status },
    );
  }
  return NextResponse.json(result);
}
