import { auth } from "@clerk/nextjs/server";
import { NextResponse } from "next/server";
import { isSubscriptionPlanTier } from "@/app/lib/subscriptionPlan";
import { getSupabaseAdmin } from "@/app/lib/supabase/admin";
import { ensureUnpaidTrialStarted } from "@/app/lib/userTrial";

export async function GET() {
  const { userId } = await auth();
  if (!userId) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  await ensureUnpaidTrialStarted(userId);

  const supabase = getSupabaseAdmin();
  if (!supabase) {
    return NextResponse.json(
      { error: "Server misconfigured: missing Supabase service role" },
      { status: 503 },
    );
  }

  const { data, error } = await supabase
    .from("user_subscription")
    .select("plan_tier, updated_at, stripe_subscription_id")
    .eq("clerk_user_id", userId)
    .maybeSingle();

  if (error) {
    console.error("[subscription GET]", error.message);
    return NextResponse.json({ error: "Database error" }, { status: 500 });
  }

  const plan = data?.plan_tier;
  const tier = isSubscriptionPlanTier(plan) ? plan : "free";
  const hasStripeSubscription =
    typeof data?.stripe_subscription_id === "string" && data.stripe_subscription_id.length > 0;

  return NextResponse.json({
    plan: tier,
    updatedAt: data?.updated_at ?? null,
    canCancelSubscription: tier !== "free" && hasStripeSubscription,
  });
}
