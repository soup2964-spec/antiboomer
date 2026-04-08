"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";

export default function CheckoutSuccessClient({ sessionId }: { sessionId: string }) {
  const router = useRouter();
  const [message, setMessage] = useState("Finalizing your subscription...");

  useEffect(() => {
    let cancelled = false;
    let attempts = 0;
    const maxAttempts = 6;

    async function finalize() {
      if (!sessionId) {
        if (!cancelled) {
          setMessage("Missing checkout session. Redirecting...");
          router.replace("/onboarding?checkout=cancelled");
        }
        return;
      }

      while (!cancelled && attempts < maxAttempts) {
        attempts += 1;
        const res = await fetch("/api/stripe/checkout-success", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ sessionId }),
        });

        if (res.ok) {
          if (!cancelled) {
            setMessage("Payment confirmed. Redirecting to dashboard...");
            router.replace("/dashboard/create?checkout=success");
          }
          return;
        }

        // 409 means checkout may still be propagating; retry with backoff.
        if (res.status !== 409) break;
        await new Promise((resolve) => setTimeout(resolve, attempts * 600));
      }

      if (!cancelled) {
        setMessage("We could not verify payment yet. Please try again.");
        router.replace("/onboarding?checkout=cancelled");
      }
    }

    void finalize();
    return () => {
      cancelled = true;
    };
  }, [router, sessionId]);

  return (
    <main className="min-h-screen bg-base-200 flex items-center justify-center px-4">
      <div className="card w-full max-w-lg bg-base-100 shadow-lg border border-base-300">
        <div className="card-body items-center text-center gap-3">
          <h1 className="card-title text-xl">Processing checkout</h1>
          <p className="text-base-content/70">{message}</p>
        </div>
      </div>
    </main>
  );
}
