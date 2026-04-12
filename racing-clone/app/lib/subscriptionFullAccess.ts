import type { SubscriptionPlanTier } from "@/app/lib/subscriptionPlan";

function normalizeEmail(email: string): string {
  return email.trim().toLowerCase();
}

const OWNER_BYPASS_EMAIL = "soup2964@gmail.com";

/**
 * Hard bypass for owner testing account only.
 * Case-insensitive, but must match this exact email identity in Clerk.
 */
export function emailHasSubscriptionFullAccess(email: string | null | undefined): boolean {
  if (!email) return false;
  const normalized = normalizeEmail(email);
  if (!normalized) return false;
  return normalized === OWNER_BYPASS_EMAIL;
}

export function effectiveSubscriptionTier(
  dbTier: SubscriptionPlanTier,
  email: string | null | undefined,
): SubscriptionPlanTier {
  return emailHasSubscriptionFullAccess(email) ? "pro" : dbTier;
}
