import { auth } from "@clerk/nextjs/server";
import { NextResponse } from "next/server";
import { getStripeServer } from "@/app/lib/stripe/server";
import { getSupabaseAdmin } from "@/app/lib/supabase/admin";
import { ensureUnpaidTrialStarted } from "@/app/lib/userTrial";

function subscriptionPeriodEnd(sub: unknown): number | null {
  if (sub && typeof sub === "object" && "current_period_end" in sub) {
    const v = (sub as { current_period_end: unknown }).current_period_end;
    if (typeof v === "number") return v;
  }
  return null;
}

export async function POST() {
  const { userId } = await auth();
  if (!userId) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  await ensureUnpaidTrialStarted(userId);

  const stripe = getStripeServer();
  if (!stripe) {
    return NextResponse.json(
      { error: "Stripe is not configured on the server." },
      { status: 503 },
    );
  }

  const supabase = getSupabaseAdmin();
  if (!supabase) {
    return NextResponse.json(
      { error: "Server misconfigured: missing Supabase service role" },
      { status: 503 },
    );
  }

  const { data, error } = await supabase
    .from("user_subscription")
    .select("plan_tier, stripe_subscription_id")
    .eq("clerk_user_id", userId)
    .maybeSingle();

  if (error) {
    console.error("[cancel-subscription]", error.message);
    return NextResponse.json({ error: "Database error" }, { status: 500 });
  }

  const subscriptionId = data?.stripe_subscription_id;
  if (!subscriptionId || data.plan_tier === "free") {
    return NextResponse.json(
      { error: "No active subscription to cancel." },
      { status: 400 },
    );
  }

  try {
    const subscription = await stripe.subscriptions.retrieve(subscriptionId);
    if (subscription.metadata?.clerk_user_id !== userId) {
      return NextResponse.json({ error: "Forbidden" }, { status: 403 });
    }

    if (subscription.status === "canceled") {
      return NextResponse.json(
        { error: "This subscription has already ended." },
        { status: 400 },
      );
    }

    if (subscription.cancel_at_period_end) {
      const end = subscriptionPeriodEnd(subscription);
      return NextResponse.json({
        ok: true,
        alreadyScheduled: true,
        ...(end != null ? { currentPeriodEnd: end } : {}),
      });
    }

    const updated = await stripe.subscriptions.update(subscription.id, {
      cancel_at_period_end: true,
    });

    const end = subscriptionPeriodEnd(updated);
    return NextResponse.json({
      ok: true,
      alreadyScheduled: false,
      ...(end != null ? { currentPeriodEnd: end } : {}),
    });
  } catch (err) {
    console.error("[cancel-subscription] Stripe error", err);
    return NextResponse.json(
      { error: "Could not cancel subscription. Try again or use the billing portal." },
      { status: 500 },
    );
  }
}
