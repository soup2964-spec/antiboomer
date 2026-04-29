import type { SubscriptionPlanTier } from "@/app/lib/subscriptionPlan";

function normalizeIdentifier(value: string): string {
  return value.trim().toLowerCase();
}

const OWNER_BYPASS_EMAIL = "soup2964@gmail.com";
<<<<<<< HEAD
const OWNER_BYPASS_CLERK_USER_ID = "user_3CGmU2VskbqAge3mK8eXprR4eg2";
=======
const OWNER_BYPASS_USER_ID = process.env.SUBSCRIPTION_FULL_ACCESS_USER_ID?.trim() ?? "";

/**
 * Canonicalize email for owner bypass checks.
 * For Gmail/Googlemail we collapse dots and +aliases so one inbox maps to one identity.
 */
function canonicalizeEmailForBypass(email: string): string {
  const normalized = normalizeIdentifier(email);
  const [localPartRaw, domainRaw] = normalized.split("@");
  if (!localPartRaw || !domainRaw) return normalized;
  if (domainRaw === "gmail.com" || domainRaw === "googlemail.com") {
    const localPart = localPartRaw.split("+")[0].replace(/\./g, "");
    return `${localPart}@gmail.com`;
  }
  return normalized;
}
>>>>>>> 3c836ab (fix(auth): keep owner account out of onboarding funnel)

/**
 * Hard bypass for owner testing account only.
 * Case-insensitive, plus Gmail aliases collapse to the same canonical account.
 */
export function emailHasSubscriptionFullAccess(email: string | null | undefined): boolean {
  if (!email) return false;
  const normalized = canonicalizeEmailForBypass(email);
  if (!normalized) return false;
  return normalized === canonicalizeEmailForBypass(OWNER_BYPASS_EMAIL);
}

/**
 * Optional Clerk userId bypass for cases where email claims are unavailable.
 */
export function userIdHasSubscriptionFullAccess(
  clerkUserId: string | null | undefined,
): boolean {
  if (!clerkUserId || !OWNER_BYPASS_USER_ID) return false;
  return normalizeIdentifier(clerkUserId) === normalizeIdentifier(OWNER_BYPASS_USER_ID);
}

/** Hard bypass by Clerk user id for environments where email resolution is inconsistent. */
export function userIdHasSubscriptionFullAccess(userId: string | null | undefined): boolean {
  if (!userId) return false;
  return userId.trim() === OWNER_BYPASS_CLERK_USER_ID;
}

export function effectiveSubscriptionTier(
  dbTier: SubscriptionPlanTier,
  email: string | null | undefined,
<<<<<<< HEAD
  userId?: string | null | undefined,
): SubscriptionPlanTier {
  return emailHasSubscriptionFullAccess(email) || userIdHasSubscriptionFullAccess(userId)
    ? "pro"
    : dbTier;
=======
  clerkUserId?: string | null,
): SubscriptionPlanTier {
  if (emailHasSubscriptionFullAccess(email) || userIdHasSubscriptionFullAccess(clerkUserId)) {
    return "pro";
  }
  return dbTier;
>>>>>>> 3c836ab (fix(auth): keep owner account out of onboarding funnel)
}
