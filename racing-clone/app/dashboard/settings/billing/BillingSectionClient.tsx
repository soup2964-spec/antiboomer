"use client";

import Link from "next/link";
import { useCallback, useEffect, useState } from "react";
import { isSubscriptionPlanTier, type SubscriptionPlanTier } from "@/app/lib/subscriptionPlan";

type SubscriptionPayload = {
  plan: SubscriptionPlanTier;
  canCancelSubscription?: boolean;
};

export function BillingSectionClient() {
  const [loading, setLoading] = useState(true);
  const [canceling, setCanceling] = useState(false);
  const [canCancel, setCanCancel] = useState(false);
  const [message, setMessage] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const load = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await fetch("/api/me/subscription", { credentials: "include" });
      if (!res.ok) {
        setError(res.status === 401 ? "Sign in to manage billing." : "Could not load subscription.");
        setCanCancel(false);
        return;
      }
      const data: unknown = await res.json();
      if (
        data &&
        typeof data === "object" &&
        "plan" in data &&
        isSubscriptionPlanTier((data as SubscriptionPayload).plan)
      ) {
        const payload = data as SubscriptionPayload;
        setCanCancel(Boolean(payload.canCancelSubscription));
      } else {
        setCanCancel(false);
      }
    } catch {
      setError("Could not load subscription.");
      setCanCancel(false);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void load();
  }, [load]);

  const formatPeriodEnd = (unix: number) =>
    new Date(unix * 1000).toLocaleDateString(undefined, {
      year: "numeric",
      month: "short",
      day: "numeric",
    });

  async function handleCancel() {
    setMessage(null);
    setError(null);

    const confirmed = window.confirm(
      "Cancel your subscription at the end of the current billing period? You keep access until then.",
    );
    if (!confirmed) return;

    setCanceling(true);
    try {
      const res = await fetch("/api/stripe/cancel-subscription", {
        method: "POST",
        credentials: "include",
      });
      const body: unknown = await res.json().catch(() => ({}));
      const errMsg =
        body && typeof body === "object" && "error" in body && typeof (body as { error: unknown }).error === "string"
          ? (body as { error: string }).error
          : null;

      if (!res.ok) {
        setError(errMsg || "Could not cancel subscription.");
        return;
      }

      const periodEnd =
        body &&
        typeof body === "object" &&
        "currentPeriodEnd" in body &&
        typeof (body as { currentPeriodEnd: unknown }).currentPeriodEnd === "number"
          ? (body as { currentPeriodEnd: number }).currentPeriodEnd
          : null;

      const alreadyScheduled =
        body &&
        typeof body === "object" &&
        "alreadyScheduled" in body &&
        (body as { alreadyScheduled: unknown }).alreadyScheduled === true;

      if (periodEnd != null) {
        setMessage(
          alreadyScheduled
            ? `Cancellation was already scheduled. Access continues through ${formatPeriodEnd(periodEnd)}.`
            : `Subscription will end after ${formatPeriodEnd(periodEnd)}. You can keep using paid features until then.`,
        );
      } else {
        setMessage("Your subscription cancellation has been scheduled.");
      }
      await load();
    } catch {
      setError("Could not cancel subscription.");
    } finally {
      setCanceling(false);
    }
  }

  return (
    <div className="rounded-xl bg-base-100 p-6 shadow-sm">
      <h2 className="mb-2 text-lg font-semibold text-base-content">Billing</h2>
      <p className="mb-4 text-sm text-base-content/60 max-w-xl">
        Update payment method, view invoices, and manage your subscription.
      </p>

      {message && (
        <div className="mb-4 rounded-lg border border-success/30 bg-success/10 px-3 py-2 text-sm text-base-content">
          {message}
        </div>
      )}
      {error && (
        <div className="mb-4 rounded-lg border border-error/30 bg-error/10 px-3 py-2 text-sm text-error">
          {error}
        </div>
      )}

      <div className="flex flex-wrap items-center gap-2">
        <Link href="/dashboard/settings/plans" className="btn btn-primary btn-sm">
          View plans
        </Link>
        {canCancel && (
          <button
            type="button"
            className="btn btn-outline btn-sm border-error/40 text-error hover:bg-error/10 hover:border-error"
            onClick={() => void handleCancel()}
            disabled={loading || canceling}
          >
            {canceling ? "Canceling…" : "Cancel subscription"}
          </button>
        )}
      </div>
      {loading && !canCancel && <p className="mt-3 text-xs text-base-content/50">Loading billing status…</p>}
    </div>
  );
}
