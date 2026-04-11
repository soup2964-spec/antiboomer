"use client";

import type { RefObject } from "react";
import { useCallback, useState } from "react";
import { Loader2, Send } from "lucide-react";

export function ShareFeedbackDialog({
  dialogRef,
}: {
  dialogRef: RefObject<HTMLDialogElement | null>;
}) {
  const [message, setMessage] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [sent, setSent] = useState(false);

  const reset = useCallback(() => {
    setMessage("");
    setError(null);
    setSent(false);
    setBusy(false);
  }, []);

  const close = useCallback(() => {
    dialogRef.current?.close();
  }, [dialogRef]);

  const onSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setBusy(true);
    try {
      const res = await fetch("/api/me/feedback", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ message: message.trim() }),
      });
      const data = (await res.json().catch(() => ({}))) as { error?: string };
      if (!res.ok) {
        setError(data.error || "Something went wrong.");
        return;
      }
      setSent(true);
      setMessage("");
    } catch {
      setError("Network error. Check your connection and try again.");
    } finally {
      setBusy(false);
    }
  };

  return (
    <dialog
      ref={dialogRef}
      className="modal"
      onClose={reset}
      aria-labelledby="share-feedback-title"
    >
      <div className="modal-box max-w-lg">
        <h2 id="share-feedback-title" className="font-semibold text-lg mb-1">
          Share feedback
        </h2>
        <p className="text-sm text-base-content/70 mb-4">
          Tell us what&apos;s working, what isn&apos;t, or what you&apos;d like to see. Your
          message goes straight to the team.
        </p>

        {sent ? (
          <div className="space-y-4">
            <p className="text-sm text-success">
              Thanks — we received your note and&apos;ll read it soon.
            </p>
            <div className="modal-action mt-0">
              <button type="button" className="btn btn-primary" onClick={close}>
                Close
              </button>
            </div>
          </div>
        ) : (
          <form onSubmit={onSubmit} className="space-y-3">
            <label className="form-control w-full">
              <span className="label py-1">
                <span className="label-text text-sm font-medium">Message</span>
              </span>
              <textarea
                className="textarea textarea-bordered w-full min-h-[140px] text-sm"
                placeholder="Your feedback…"
                value={message}
                onChange={(e) => setMessage(e.target.value)}
                disabled={busy}
                maxLength={12000}
                required
              />
            </label>

            {error ? (
              <p className="text-sm text-error" role="alert">
                {error}
              </p>
            ) : null}

            <div className="modal-action mt-2 gap-2">
              <button
                type="button"
                className="btn btn-ghost"
                onClick={close}
                disabled={busy}
              >
                Cancel
              </button>
              <button
                type="submit"
                className="btn btn-primary gap-2"
                disabled={busy || message.trim().length < 10}
              >
                {busy ? (
                  <>
                    <Loader2 className="size-4 animate-spin shrink-0" aria-hidden />
                    Sending…
                  </>
                ) : (
                  <>
                    <Send className="size-4 shrink-0" aria-hidden />
                    Send
                  </>
                )}
              </button>
            </div>
          </form>
        )}
      </div>
      <form method="dialog" className="modal-backdrop">
        <button type="submit" aria-label="Close feedback dialog" className="cursor-default">
          close
        </button>
      </form>
    </dialog>
  );
}
