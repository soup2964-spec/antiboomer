"use client";

import { useAuth } from "@clerk/nextjs";
import { useCallback, useEffect, useState } from "react";
import {
  isSubscriptionPlanTier,
  parseSubscriptionPlan,
  readSubscriptionPlan,
  SUBSCRIPTION_PLAN_STORAGE_KEY,
  subscriptionPlanLabel,
  writeSubscriptionPlan,
  type SubscriptionPlanTier,
} from "@/app/lib/subscriptionPlan";

const DEFAULT_TIER: SubscriptionPlanTier = "free";

function initialTier(): SubscriptionPlanTier {
  if (typeof window === "undefined") return DEFAULT_TIER;
  return readSubscriptionPlan() ?? DEFAULT_TIER;
}

async function fetchServerPlan(signal?: AbortSignal): Promise<SubscriptionPlanTier | null> {
  const res = await fetch("/api/me/subscription", { credentials: "include", signal });
  if (!res.ok) return null;
  const data: unknown = await res.json();
  if (data && typeof data === "object" && "plan" in data && isSubscriptionPlanTier((data as { plan: unknown }).plan)) {
    return (data as { plan: SubscriptionPlanTier }).plan;
  }
  return null;
}

export function useSubscriptionPlan() {
  const { isLoaded, userId } = useAuth();
  const [plan, setPlanState] = useState<SubscriptionPlanTier>(initialTier);

  useEffect(() => {
    const onStorage = (e: StorageEvent) => {
      if (e.key !== SUBSCRIPTION_PLAN_STORAGE_KEY) return;
      if (userId) return;
      setPlanState(parseSubscriptionPlan(e.newValue) ?? DEFAULT_TIER);
    };
    window.addEventListener("storage", onStorage);
    return () => window.removeEventListener("storage", onStorage);
  }, [userId]);

  useEffect(() => {
    if (!isLoaded || !userId) return;

    const ac = new AbortController();
    let cancelled = false;
    (async () => {
      try {
        const serverPlan = await fetchServerPlan(ac.signal);
        if (cancelled || serverPlan === null) return;
        writeSubscriptionPlan(serverPlan);
        setPlanState(serverPlan);
        window.dispatchEvent(new Event("Sponsorfi-plan-change"));
      } catch {
        // Aborted navigation / strict mode remount
      }
    })();

    return () => {
      cancelled = true;
      ac.abort();
    };
  }, [isLoaded, userId]);

  useEffect(() => {
    if (!isLoaded || userId) return;
    setPlanState(readSubscriptionPlan() ?? DEFAULT_TIER);
  }, [isLoaded, userId]);

  const refreshPlan = useCallback(async () => {
    if (!userId) {
      setPlanState(readSubscriptionPlan() ?? DEFAULT_TIER);
      return;
    }
    const serverPlan = await fetchServerPlan(undefined);
    if (serverPlan === null) return;
    writeSubscriptionPlan(serverPlan);
    setPlanState(serverPlan);
    window.dispatchEvent(new Event("Sponsorfi-plan-change"));
  }, [userId]);

  const setPlan = useCallback(
    (tier: SubscriptionPlanTier) => {
      if (userId) {
        return;
      }
      writeSubscriptionPlan(tier);
      setPlanState(tier);
      window.dispatchEvent(new Event("Sponsorfi-plan-change"));
    },
    [userId],
  );

  useEffect(() => {
    const onCustom = () => {
      setPlanState(readSubscriptionPlan() ?? DEFAULT_TIER);
    };
    window.addEventListener("Sponsorfi-plan-change", onCustom);
    return () => window.removeEventListener("Sponsorfi-plan-change", onCustom);
  }, []);

  return {
    plan,
    setPlan,
    refreshPlan,
    label: subscriptionPlanLabel(plan),
  };
}
