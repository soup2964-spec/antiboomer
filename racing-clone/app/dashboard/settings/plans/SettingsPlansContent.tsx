"use client";

import { PricingCards } from "@/app/components/Pricing";
import { useSubscriptionPlan } from "@/app/hooks/useSubscriptionPlan";

export function SettingsPlansContent() {
  const { plan } = useSubscriptionPlan();

  return (
    <div className="overflow-x-hidden rounded-xl border border-base-300 bg-base-100 shadow-sm">
      <PricingCards compact activePlan={plan} />
    </div>
  );
}
