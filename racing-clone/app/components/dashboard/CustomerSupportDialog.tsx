"use client";

/**
 * Customer support / complaints — opens the user’s mail app with a prefilled message to you.
 * Standalone from Connected Emails, IMAP, SMTP outreach, and campaign sending.
 */

import { useUser } from "@clerk/nextjs";
import type { RefObject } from "react";
import { useCallback, useState } from "react";
import { Mail, Send } from "lucide-react";
import { customerSupportMailtoWithBodyHref } from "@/app/config/site";

export function CustomerSupportDialog({
  dialogRef,
}: {
  dialogRef: RefObject<HTMLDialogElement | null>;
}) {
  const { user, isLoaded } = useUser();
  const [message, setMessage] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [opened, setOpened] = useState(false);

  const reset = useCallback(() => {
    setMessage("");
    setError(null);
    setOpened(false);
  }, []);

  const close = useCallback(() => {
    dialogRef.current?.close();
  }, [dialogRef]);

  const onSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    if (!isLoaded || !user?.id) {
      setError("Sign in to contact support.");
      return;
    }
    const primary = user.primaryEmailAddress?.emailAddress;
    const fallback = user.emailAddresses?.[0]?.emailAddress;
    const fromEmail = primary || fallback;
    if (!fromEmail) {
      setError("Add an email address to your account first.");
      return;
    }
    const fromName =
      [user.firstName, user.lastName].filter(Boolean).join(" ").trim() || "User";

    const href = customerSupportMailtoWithBodyHref({
      message: message.trim(),
      fromName,
      fromEmail,
      userId: user.id,
    });

    setOpened(true);
    setMessage("");
    window.location.href = href;
  };

  return (
    <dialog
      ref={dialogRef}
      className="modal"
      onClose={reset}
      aria-labelledby="customer-support-title"
    >
      <div className="modal-box max-w-lg">
        <h2 id="customer-support-title" className="font-semibold text-lg mb-1">
          Contact support
        </h2>
        <p className="text-sm text-base-content/70 mb-4">
          Problems with billing, bugs, or your account? Describe what happened and we&apos;ll open
          your email app so you can send it to our team. (This does not use your connected outreach
          email.)
        </p>

        {opened ? (
          <div className="space-y-4">
            <p className="text-sm text-success flex items-start gap-2">
              <Mail className="size-4 shrink-0 mt-0.5" aria-hidden />
              If your mail app didn&apos;t open, allow pop-ups or try again on desktop.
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
                <span className="label-text text-sm font-medium">What can we help with?</span>
              </span>
              <textarea
                className="textarea textarea-bordered w-full min-h-[140px] text-sm"
                placeholder="Describe the issue, steps to reproduce, or what you expected to happen…"
                value={message}
                onChange={(e) => setMessage(e.target.value)}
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
              <button type="button" className="btn btn-ghost" onClick={close}>
                Cancel
              </button>
              <button
                type="submit"
                className="btn btn-primary gap-2"
                disabled={!isLoaded || message.trim().length < 10}
              >
                <Send className="size-4 shrink-0" aria-hidden />
                Open in email app
              </button>
            </div>
          </form>
        )}
      </div>
      <form method="dialog" className="modal-backdrop">
        <button type="submit" aria-label="Close support dialog" className="cursor-default">
          close
        </button>
      </form>
    </dialog>
  );
}
