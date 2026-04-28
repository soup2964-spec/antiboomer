import { auth, currentUser } from "@clerk/nextjs/server";
import { NextResponse } from "next/server";
import { clerkPrimaryEmail } from "@/app/lib/clerkUserDisplay";
import { isSubscriptionPlanTier } from "@/app/lib/subscriptionPlan";
import { effectiveSubscriptionTier } from "@/app/lib/subscriptionFullAccess";
import { getSupabaseAdmin } from "@/app/lib/supabase/admin";
import { ensureUnpaidTrialStarted } from "@/app/lib/userTrial";

export async function GET() {
  const { userId, sessionClaims } = await auth();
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

  const [user] = await Promise.all([currentUser(), ensureUnpaidTrialStarted(userId)]);
  const claimEmail =
    (typeof sessionClaims?.email === "string" ? sessionClaims.email : "") ||
    (typeof sessionClaims?.email_address === "string" ? sessionClaims.email_address : "");
  const primaryEmail = clerkPrimaryEmail(user) || claimEmail;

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
  const dbTier = isSubscriptionPlanTier(plan) ? plan : "free";
  const tier = effectiveSubscriptionTier(dbTier, primaryEmail, userId);
  const hasStripeSubscription =
    typeof data?.stripe_subscription_id === "string" && data.stripe_subscription_id.length > 0;

  return NextResponse.json({
    plan: tier,
    updatedAt: data?.updated_at ?? null,
    canCancelSubscription: tier !== "free" && hasStripeSubscription,
  });
}
