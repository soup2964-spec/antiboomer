"use client";

import { isClerkAPIResponseError } from "@clerk/nextjs/errors";
import { useAuth, useSignIn } from "@clerk/nextjs";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { useEffect, useState } from "react";
import { Loader2 } from "lucide-react";
import { getRedirectDestination } from "@/app/lib/auth/redirectDestination";
import GoogleGMark from "@/app/components/auth/GoogleGMark";

const DASHBOARD_HOME = "/dashboard/create";

export default function CustomSignInForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const { isSignedIn, isLoaded: authLoaded } = useAuth();
  const { signIn, fetchStatus } = useSignIn();
  const [email, setEmail] = useState("");
  const [code, setCode] = useState("");
  const [codeSent, setCodeSent] = useState(false);
  const [busy, setBusy] = useState(false);
  /** Clerk sign-in uses two server steps (`create` then `emailCode.sendCode`); surfacing each reduces “nothing is happening” feel. */
  const [sendPhase, setSendPhase] = useState<"idle" | "creating" | "sending">("idle");
  const [formError, setFormError] = useState<string | null>(null);
  const [trustCode, setTrustCode] = useState("");
  const afterAuthPath = getRedirectDestination(
    searchParams.get("redirect_url"),
    DASHBOARD_HOME,
  );

  const createAccountHref =
    searchParams.get("redirect_url") != null
      ? `/create-account?redirect_url=${encodeURIComponent(searchParams.get("redirect_url")!)}`
      : "/create-account";

  useEffect(() => {
    if (authLoaded && isSignedIn) {
      router.replace(afterAuthPath);
    }
  }, [authLoaded, isSignedIn, afterAuthPath, router]);

  const finalizeSignIn = async () => {
    if (!signIn || signIn.status !== "complete") return;
    const { error } = await signIn.finalize({
      navigate: async ({ session, decorateUrl }) => {
        if (session?.currentTask) {
          setFormError(
            "Your account has a pending setup step. Finish it in the prompt above, or contact support.",
          );
          return;
        }
        const url = decorateUrl(afterAuthPath);
        if (url.startsWith("http")) {
          window.location.href = url;
        } else {
          router.push(url);
        }
      },
    });
    if (error) {
      setFormError(error.message ?? "Could not finish sign-in.");
    }
  };

  const onGoogle = async () => {
    if (!signIn) return;
    setFormError(null);
    setBusy(true);
    try {
      const { error } = await signIn.sso({
        strategy: "oauth_google",
        redirectUrl: afterAuthPath,
        redirectCallbackUrl: "/sso-callback",
      });
      if (error) {
        setFormError(error.message ?? "Google sign-in could not start.");
      }
    } finally {
      setBusy(false);
    }
  };

  const onSendCode = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!signIn) return;
    const trimmed = email.trim();
    if (!trimmed) return;

    setFormError(null);
    setBusy(true);
    setSendPhase("creating");
    try {
      const { error: createError } = await signIn.create({ identifier: trimmed });
      if (createError) {
        setFormError(createError.message ?? "Could not start sign-in.");
        return;
      }

      setSendPhase("sending");
      const { error: sendError } = await signIn.emailCode.sendCode({
        emailAddress: trimmed,
      });
      if (sendError) {
        setFormError(sendError.message ?? "Could not send the code.");
        return;
      }

      setCodeSent(true);
      setCode("");
    } catch (err) {
      if (isClerkAPIResponseError(err)) {
        setFormError(err.errors?.[0]?.message ?? "Something went wrong.");
      } else {
        setFormError("Something went wrong. Try again.");
      }
    } finally {
      setBusy(false);
      setSendPhase("idle");
    }
  };

  const onVerifyCode = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!signIn) return;
    const trimmed = code.trim();
    if (!trimmed) return;

    setFormError(null);
    setBusy(true);
    try {
      const { error } = await signIn.emailCode.verifyCode({ code: trimmed });
      if (error) {
        setFormError(error.message ?? "That code is not valid.");
        return;
      }

      if (signIn.status === "complete") {
        await finalizeSignIn();
        return;
      }

      if (signIn.status === "needs_second_factor") {
        setFormError(
          "This account needs an extra sign-in step. Contact support or try another method enabled on your account.",
        );
        return;
      }

      if (signIn.status === "needs_client_trust") {
        const emailFactor = signIn.supportedSecondFactors?.find(
          (f) => f.strategy === "email_code",
        );
        if (emailFactor) {
          const { error: trustSendErr } = await signIn.mfa.sendEmailCode();
          if (trustSendErr) {
            setFormError(trustSendErr.message ?? "Could not send the verification code.");
            return;
          }
        } else {
          setFormError("Additional verification is required. Try again from another device or contact support.");
        }
        return;
      }

      setFormError("Sign-in is not complete yet. Try again or request a new code.");
    } catch (err) {
      if (isClerkAPIResponseError(err)) {
        setFormError(err.errors?.[0]?.message ?? "Verification failed.");
      } else {
        setFormError("Verification failed.");
      }
    } finally {
      setBusy(false);
    }
  };

  const onSubmitTrustCode = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!signIn) return;
    setFormError(null);
    setBusy(true);
    try {
      const { error } = await signIn.mfa.verifyEmailCode({ code: trustCode.trim() });
      if (error) {
        setFormError(error.message ?? "That code is not valid.");
        return;
      }

      if (signIn.status === "complete") {
        await finalizeSignIn();
      } else {
        setFormError("That code did not finish sign-in. Try again or request a new one.");
      }
    } catch (err) {
      if (isClerkAPIResponseError(err)) {
        setFormError(err.errors?.[0]?.message ?? "Verification failed.");
      } else {
        setFormError("Verification failed.");
      }
    } finally {
      setBusy(false);
    }
  };

  const onResendOtp = async () => {
    if (!signIn) return;
    const trimmed = email.trim();
    if (!trimmed) return;
    setFormError(null);
    setBusy(true);
    try {
      const { error } = await signIn.emailCode.sendCode({ emailAddress: trimmed });
      if (error) {
        setFormError(error.message ?? "Could not resend the code.");
      }
    } finally {
      setBusy(false);
    }
  };

  if (!authLoaded) {
    return (
      <div className="flex justify-center py-12">
        <Loader2 className="size-8 animate-spin text-primary" aria-hidden />
      </div>
    );
  }

  if (!signIn) {
    return (
      <p className="text-center text-sm text-error" role="alert">
        Sign-in is unavailable. Refresh the page or try again later.
      </p>
    );
  }

  /** Clerk may briefly refetch the SignIn object; keep UI visible instead of a full-page spinner. */
  const sessionHydrating = fetchStatus === "fetching";

  const needsTrust = signIn.status === "needs_client_trust";

  return (
    <div className="flex flex-col gap-6">
      {/* Bot / abuse protection (Clerk may require this when enabled on the instance). */}
      <div id="clerk-captcha" className="empty:hidden" />

      {!needsTrust ? (
        <>
          <button
            type="button"
            disabled={busy || sessionHydrating}
            onClick={onGoogle}
            className="flex w-full items-center justify-center gap-3 rounded-lg border border-base-300 bg-base-100 px-4 py-3 text-sm font-medium text-base-content shadow-none transition-colors hover:bg-base-200/80 disabled:opacity-60"
          >
            <GoogleGMark className="size-5 shrink-0" />
            Continue with Google
          </button>

          <div className="flex items-center gap-3 text-sm text-base-content/45">
            <span className="h-px flex-1 bg-base-300/70" />
            <span>or</span>
            <span className="h-px flex-1 bg-base-300/70" />
          </div>
        </>
      ) : null}

      {needsTrust ? (
        <form onSubmit={onSubmitTrustCode} className="flex flex-col gap-4">
          <p className="text-sm text-base-content/70">
            Enter the verification code we sent to your email to confirm this device.
          </p>
          <div>
            <label htmlFor="trust-code" className="mb-1 block text-sm font-medium text-base-content/80">
              Verification code
            </label>
            <input
              id="trust-code"
              className="input input-bordered w-full rounded-lg border-base-300 bg-base-100 min-h-12"
              value={trustCode}
              onChange={(e) => setTrustCode(e.target.value)}
              autoComplete="one-time-code"
              required
            />
          </div>
          <button
            type="submit"
            disabled={busy || sessionHydrating || !trustCode.trim()}
            className="btn btn-primary w-full rounded-lg min-h-12 font-semibold border-0 shadow-sm"
          >
            {busy ? <Loader2 className="size-5 animate-spin" /> : "Verify"}
          </button>
          <button
            type="button"
            className="btn btn-ghost btn-sm"
            disabled={busy || sessionHydrating}
            onClick={async () => {
              setBusy(true);
              try {
                await signIn.mfa.sendEmailCode();
              } finally {
                setBusy(false);
              }
            }}
          >
            Resend code
          </button>
        </form>
      ) : !codeSent ? (
        <form onSubmit={onSendCode} className="flex flex-col gap-4">
          <div>
            <label htmlFor="signin-email" className="mb-1 block text-sm font-medium text-base-content/80">
              Email
            </label>
            <input
              id="signin-email"
              type="email"
              autoComplete="email"
              placeholder="you@company.com"
              className="input input-bordered w-full rounded-lg border-base-300 bg-base-100 min-h-12"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
            />
          </div>
          <p className="text-sm text-base-content/60">
            We&apos;ll email you a one-time code. No password needed. Delivery is from Clerk’s mail servers—often instant, but some inboxes delay a minute or hide it under Promotions or spam.
          </p>
          <button
            type="submit"
            disabled={busy || sessionHydrating || !email.trim()}
            className="btn btn-primary inline-flex w-full items-center justify-center gap-2 rounded-lg min-h-12 font-semibold border-0 shadow-sm"
          >
            {busy ? (
              <>
                <Loader2 className="size-5 shrink-0 animate-spin" />
                <span>
                  {sendPhase === "creating"
                    ? "Starting sign-in…"
                    : sendPhase === "sending"
                      ? "Sending code…"
                      : "Working…"}
                </span>
              </>
            ) : (
              "Send code"
            )}
          </button>
        </form>
      ) : (
        <form onSubmit={onVerifyCode} className="flex flex-col gap-4">
          <p className="text-sm text-base-content/70">
            Enter the code we sent to <span className="font-medium text-base-content">{email}</span>.
          </p>
          <div>
            <label htmlFor="signin-otp" className="mb-1 block text-sm font-medium text-base-content/80">
              One-time code
            </label>
            <input
              id="signin-otp"
              className="input input-bordered w-full rounded-lg border-base-300 bg-base-100 min-h-12 tracking-widest"
              value={code}
              onChange={(e) => setCode(e.target.value)}
              autoComplete="one-time-code"
              inputMode="numeric"
              autoFocus
              required
            />
          </div>
          <button
            type="submit"
            disabled={busy || sessionHydrating || !code.trim()}
            className="btn btn-primary w-full rounded-lg min-h-12 font-semibold border-0 shadow-sm"
          >
            {busy ? <Loader2 className="size-5 animate-spin" /> : "Sign in"}
          </button>
          <div className="flex flex-wrap items-center justify-center gap-2 text-sm">
            <button
              type="button"
              className="btn btn-ghost btn-sm"
              disabled={busy || sessionHydrating}
              onClick={onResendOtp}
            >
              Resend code
            </button>
            <span className="text-base-content/30">·</span>
            <button
              type="button"
              className="btn btn-ghost btn-sm"
              disabled={busy || sessionHydrating}
              onClick={async () => {
                setCodeSent(false);
                setCode("");
                setFormError(null);
                await signIn.reset();
              }}
            >
              Use a different email
            </button>
          </div>
        </form>
      )}

      {formError ? (
        <p className="text-center text-sm text-error" role="alert">
          {formError}
        </p>
      ) : null}

      <p className="text-center text-sm text-base-content/70">
        Don&apos;t have an account?{" "}
        <Link
          href={createAccountHref}
          className="font-semibold text-primary hover:text-primary-focus underline-offset-2 hover:underline"
        >
          Create one
        </Link>
      </p>
    </div>
  );
}
