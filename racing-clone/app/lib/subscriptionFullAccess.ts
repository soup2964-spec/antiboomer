import { CUSTOMER_SUPPORT_INBOX_EMAIL } from "@/app/config/site";
import type { SubscriptionPlanTier } from "@/app/lib/subscriptionPlan";

function normalizeEmail(email: string): string {
  return email.trim().toLowerCase();
}

/**
 * Full access without Stripe:
 * 1. `SUBSCRIPTION_FULL_ACCESS_EMAILS` — comma-separated server env (founders, testers).
 * 2. Same address as `CUSTOMER_SUPPORT_INBOX_EMAIL` (see site.ts / NEXT_PUBLIC_CUSTOMER_SUPPORT_EMAIL)
 *    so the owner inbox used for “Contact support” matches their Clerk login without a second env.
 *
 * Case-insensitive. Clerk must use this exact address as the account’s primary email.
 */
export function emailHasSubscriptionFullAccess(email: string | null | undefined): boolean {
  if (!email) return false;
  const normalized = normalizeEmail(email);
  if (!normalized) return false;

  const raw = process.env.SUBSCRIPTION_FULL_ACCESS_EMAILS ?? "";
  for (const part of raw.split(",")) {
    const p = part.trim().toLowerCase();
    if (p && p === normalized) return true;
  }

  const supportInbox = normalizeEmail(CUSTOMER_SUPPORT_INBOX_EMAIL);
  if (supportInbox && normalized === supportInbox) return true;

  return false;
}

export function effectiveSubscriptionTier(
  dbTier: SubscriptionPlanTier,
  email: string | null | undefined,
): SubscriptionPlanTier {
  return emailHasSubscriptionFullAccess(email) ? "pro" : dbTier;
}
