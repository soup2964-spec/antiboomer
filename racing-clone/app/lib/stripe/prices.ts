export type StripePlanTier = "amateur" | "pro";
export type StripeBillingCycle = "monthly" | "yearly";

const PRICE_ENV_MAP: Record<StripePlanTier, Record<StripeBillingCycle, string | undefined>> = {
  amateur: {
    monthly: process.env.STRIPE_PRICE_AMATEUR_MONTHLY ?? process.env.STRIPE_PRICE_AMATEUR,
    yearly: process.env.STRIPE_PRICE_AMATEUR_YEARLY,
  },
  pro: {
    monthly: process.env.STRIPE_PRICE_PRO_MONTHLY ?? process.env.STRIPE_PRICE_PRO,
    yearly: process.env.STRIPE_PRICE_PRO_YEARLY,
  },
};

export function getStripePriceId(
  tier: StripePlanTier,
  billingCycle: StripeBillingCycle,
): string | null {
  return PRICE_ENV_MAP[tier][billingCycle] ?? null;
}

export function resolveTierFromPriceId(priceId: string | null | undefined): StripePlanTier | null {
  if (!priceId) return null;
  for (const tier of Object.keys(PRICE_ENV_MAP) as StripePlanTier[]) {
    for (const cycle of Object.keys(PRICE_ENV_MAP[tier]) as StripeBillingCycle[]) {
      if (PRICE_ENV_MAP[tier][cycle] === priceId) return tier;
    }
  }
  return null;
}
