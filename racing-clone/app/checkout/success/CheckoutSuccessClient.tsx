"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";

export default function CheckoutSuccessClient({ sessionId }: { sessionId: string }) {
  const router = useRouter();
  const hasAutoAttemptedRef = useRef(false);
  const [message, setMessage] = useState("Finalizing your subscription...");
  const [errorStatus, setErrorStatus] = useState<number | null>(null);
  const [errorBody, setErrorBody] = useState<string | null>(null);

  const finalize = useCallback(async () => {
    setErrorStatus(null);
    setErrorBody(null);

    if (!sessionId) {
      setMessage("Missing checkout session ID.");
      setErrorBody("Return URL did not include session_id.");
      return;
    }

    let attempts = 0;
    const maxAttempts = 6;
    while (attempts < maxAttempts) {
      attempts += 1;
      const res = await fetch("/api/stripe/checkout-success", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ sessionId }),
        cache: "no-store",
      });

      if (res.ok) {
        setMessage("Payment confirmed. Redirecting to dashboard...");
        router.replace("/dashboard/create?checkout=success");
        return;
      }

      let parsedError = "";
      try {
        const json = (await res.json()) as { error?: string };
        parsedError = json.error ?? "";
      } catch {
        parsedError = "";
      }

      // 409 means checkout may still be propagating; retry with backoff.
      if (res.status === 409) {
        setMessage(`Waiting for Stripe confirmation (${attempts}/${maxAttempts})...`);
        await new Promise((resolve) => setTimeout(resolve, attempts * 600));
        continue;
      }

      setMessage("We could not verify your checkout.");
      setErrorStatus(res.status);
      setErrorBody(parsedError || "Unknown API error from /api/stripe/checkout-success");
      return;
    }

    setMessage("Checkout is still propagating. Please retry verification.");
    setErrorStatus(409);
    setErrorBody("Timed out waiting for checkout confirmation.");
  }, [router, sessionId]);

  useEffect(() => {
    if (hasAutoAttemptedRef.current) return;
    hasAutoAttemptedRef.current = true;
    void finalize();
  }, [finalize]);

  return (
    <main className="min-h-screen bg-base-200 flex items-center justify-center px-4">
      <div className="card w-full max-w-lg bg-base-100 shadow-lg border border-base-300">
        <div className="card-body items-center text-center gap-3">
          <h1 className="card-title text-xl">Processing checkout</h1>
          <p className="text-base-content/70">{message}</p>

          {errorStatus !== null ? (
            <div className="w-full rounded-md border border-warning/40 bg-warning/10 p-3 text-left text-sm">
              <p className="font-medium text-warning-content/90">Verification failed</p>
              <p className="mt-1 text-base-content/80">
                <span className="font-medium">Status:</span> {errorStatus}
              </p>
              <p className="mt-1 break-words text-base-content/80">
                <span className="font-medium">Error:</span> {errorBody}
              </p>
              <p className="mt-2 text-xs text-base-content/70 break-all">
                session_id: {sessionId || "(missing)"}
              </p>
            </div>
          ) : null}

          {errorStatus !== null ? (
            <div className="mt-2 flex w-full flex-col gap-2 sm:flex-row">
              <button
                type="button"
                className="btn btn-primary flex-1"
                onClick={() => {
                  void finalize();
                }}
              >
                Retry verification
              </button>
              {errorStatus === 401 ? (
                <button
                  type="button"
                  className="btn btn-secondary flex-1"
                  onClick={() => router.replace("/signin")}
                >
                  Sign in again
                </button>
              ) : null}
              <button
                type="button"
                className="btn btn-ghost flex-1"
                onClick={() => router.replace("/onboarding")}
              >
                Back to onboarding
              </button>
            </div>
          ) : null}
        </div>
      </div>
    </main>
  );
}
