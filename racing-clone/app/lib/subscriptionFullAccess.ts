import type { SubscriptionPlanTier } from "@/app/lib/subscriptionPlan";

function normalizeEmail(email: string): string {
  return email.trim().toLowerCase();
}

const OWNER_BYPASS_EMAIL = "soup2964@gmail.com";
const OWNER_BYPASS_CLERK_USER_ID = "user_3CGmU2VskbqAge3mK8eXprR4eg2";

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

/** Hard bypass by Clerk user id for environments where email resolution is inconsistent. */
export function userIdHasSubscriptionFullAccess(userId: string | null | undefined): boolean {
  if (!userId) return false;
  return userId.trim() === OWNER_BYPASS_CLERK_USER_ID;
}

export function effectiveSubscriptionTier(
  dbTier: SubscriptionPlanTier,
  email: string | null | undefined,
  userId?: string | null | undefined,
): SubscriptionPlanTier {
  return emailHasSubscriptionFullAccess(email) || userIdHasSubscriptionFullAccess(userId)
    ? "pro"
    : dbTier;
}
