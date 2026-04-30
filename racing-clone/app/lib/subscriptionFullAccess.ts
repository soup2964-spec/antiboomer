import type { SubscriptionPlanTier } from "@/app/lib/subscriptionPlan";

function normalizeIdentifier(value: string): string {
  return value.trim().toLowerCase();
}

const OWNER_BYPASS_EMAIL = "soup2964@gmail.com";
/** Fallback Clerk user id when `SUBSCRIPTION_FULL_ACCESS_USER_ID` is unset (owner dev account). */
const OWNER_BYPASS_CLERK_USER_ID = "user_3CGmU2VskbqAge3mK8eXprR4eg2";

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

function ownerBypassUserIdFromEnv(): string {
  return process.env.SUBSCRIPTION_FULL_ACCESS_USER_ID?.trim() ?? "";
}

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
 * Optional Clerk userId bypass: env `SUBSCRIPTION_FULL_ACCESS_USER_ID`, else built-in owner id.
 */
export function userIdHasSubscriptionFullAccess(
  clerkUserId: string | null | undefined,
): boolean {
  if (!clerkUserId) return false;
  const normalized = normalizeIdentifier(clerkUserId);
  const fromEnv = ownerBypassUserIdFromEnv();
  if (fromEnv && normalized === normalizeIdentifier(fromEnv)) return true;
  return normalized === normalizeIdentifier(OWNER_BYPASS_CLERK_USER_ID);
}

export function effectiveSubscriptionTier(
  dbTier: SubscriptionPlanTier,
  email: string | null | undefined,
  clerkUserId?: string | null,
): SubscriptionPlanTier {
  if (
    emailHasSubscriptionFullAccess(email) ||
    userIdHasSubscriptionFullAccess(clerkUserId ?? null)
  ) {
    return "pro";
  }
  return dbTier;
}
