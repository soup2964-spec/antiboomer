/**
 * Plan tier: persisted on the server for signed-in users (`user_subscription` + Stripe webhook).
 * Unsigned users still use `Sponsorik_subscription_plan_v1` in localStorage as a cache/demo.
 */
export type SubscriptionPlanTier = "free" | "amateur" | "pro";

export function isSubscriptionPlanTier(v: unknown): v is SubscriptionPlanTier {
  return v === "free" || v === "amateur" || v === "pro";
}

export const SUBSCRIPTION_PLAN_STORAGE_KEY = "Sponsorik_subscription_plan_v1";

export function subscriptionPlanLabel(tier: SubscriptionPlanTier): string {
  switch (tier) {
    case "free":
      return "Free trial";
    case "amateur":
      return "Amateur";
    case "pro":
      return "Pro";
    default:
      return "Free trial";
  }
}

export function parseSubscriptionPlan(raw: string | null): SubscriptionPlanTier | null {
  if (raw === "amateur" || raw === "pro" || raw === "free") return raw;
  return null;
}

export function readSubscriptionPlan(): SubscriptionPlanTier | null {
  if (typeof window === "undefined") return null;
  return parseSubscriptionPlan(localStorage.getItem(SUBSCRIPTION_PLAN_STORAGE_KEY));
}

export function writeSubscriptionPlan(tier: SubscriptionPlanTier): void {
  localStorage.setItem(SUBSCRIPTION_PLAN_STORAGE_KEY, tier);
}
