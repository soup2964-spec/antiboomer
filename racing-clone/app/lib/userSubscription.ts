import type { SubscriptionPlanTier } from "@/app/lib/subscriptionPlan";
import { getSupabaseAdmin } from "@/app/lib/supabase/admin";

export async function upsertUserSubscription(
  clerkUserId: string,
  tier: SubscriptionPlanTier,
  stripe?: { customerId: string | null; subscriptionId: string | null },
): Promise<{ ok: true } | { ok: false; message: string }> {
  const supabase = getSupabaseAdmin();
  if (!supabase) {
    return {
      ok: false,
      message:
        "Missing Supabase service role. Set SUPABASE_SERVICE_ROLE_KEY and NEXT_PUBLIC_SUPABASE_URL.",
    };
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
    const reason = [error.code, error.message, error.details, error.hint]
      .filter((part): part is string => Boolean(part))
      .join(" | ");
    console.error("[user_subscription upsert]", reason);
    return { ok: false, message: reason || "Unknown Supabase upsert error" };
  }

  return { ok: true };
}
