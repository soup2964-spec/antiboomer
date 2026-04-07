import type { SubscriptionPlanTier } from "@/app/lib/subscriptionPlan";
import { getSupabaseAdmin } from "@/app/lib/supabase/admin";

export async function upsertUserSubscription(
  clerkUserId: string,
  tier: SubscriptionPlanTier,
  stripe?: { customerId: string | null; subscriptionId: string | null },
): Promise<{ ok: true } | { ok: false; message: string }> {
  const supabase = getSupabaseAdmin();
  if (!supabase) {
    return { ok: false, message: "Missing Supabase service role" };
  }

  const { error } = await supabase.from("user_subscription").upsert(
    {
      clerk_user_id: clerkUserId,
      plan_tier: tier,
      stripe_customer_id: stripe?.customerId ?? null,
      stripe_subscription_id: stripe?.subscriptionId ?? null,
      updated_at: new Date().toISOString(),
    },
    { onConflict: "clerk_user_id" },
  );

  if (error) {
    console.error("[user_subscription upsert]", error.message);
    return { ok: false, message: error.message };
  }

  return { ok: true };
}
