import { getSupabaseAdmin } from "@/app/lib/supabase/admin";

/**
 * First time we see a signed-in user who is still "never paid" (free, no Stripe IDs),
 * record trial_started_at so the purge cron can enforce the unpaid grace window.
 */
export async function ensureUnpaidTrialStarted(clerkUserId: string): Promise<void> {
  const supabase = getSupabaseAdmin();
  if (!supabase) return;

  const { data: row, error: readErr } = await supabase
    .from("user_subscription")
    .select("trial_started_at, plan_tier, stripe_subscription_id, stripe_customer_id")
    .eq("clerk_user_id", clerkUserId)
    .maybeSingle();

  if (readErr) {
    console.error("[ensureUnpaidTrialStarted read]", readErr.message);
    return;
  }

  const now = new Date().toISOString();

  if (!row) {
    const { error } = await supabase.from("user_subscription").insert({
      clerk_user_id: clerkUserId,
      plan_tier: "free",
      trial_started_at: now,
      updated_at: now,
    });
    if (error) console.error("[ensureUnpaidTrialStarted insert]", error.message);
    return;
  }

  const neverPaid =
    row.plan_tier === "free" &&
    row.stripe_subscription_id == null &&
    row.stripe_customer_id == null;

  if (neverPaid && row.trial_started_at == null) {
    const { error } = await supabase
      .from("user_subscription")
      .update({ trial_started_at: now, updated_at: now })
      .eq("clerk_user_id", clerkUserId);
    if (error) console.error("[ensureUnpaidTrialStarted update]", error.message);
  }
}
