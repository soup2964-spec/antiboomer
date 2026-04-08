"use client";

import { isClerkAPIResponseError } from "@clerk/nextjs/errors";
import { useAuth, useSignUp } from "@clerk/nextjs";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { useEffect, useState } from "react";
import { ArrowRight, Loader2 } from "lucide-react";
import { getRedirectDestination } from "@/app/lib/auth/redirectDestination";
import GoogleGMark from "@/app/components/auth/GoogleGMark";

const AFTER_SIGN_UP = "/onboarding";

/** Email + OTP flow matches sign-in; `legal` when Clerk requires acceptance before/after verification. */
type SignUpPhase = "email" | "legal";

export default function CustomSignUpForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const { isSignedIn, isLoaded: authLoaded } = useAuth();
  const { signUp, fetchStatus } = useSignUp();

  const [email, setEmail] = useState("");
  const [code, setCode] = useState("");
  const [phase, setPhase] = useState<SignUpPhase>("email");
  const [legalAccepted, setLegalAccepted] = useState(false);
  const [codeSent, setCodeSent] = useState(false);
  const [busy, setBusy] = useState(false);
  /** After `create`, Clerk may need legal checks then `sendEmailCode`—two separate server round trips. */
  const [sendPhase, setSendPhase] = useState<"idle" | "creating" | "continuing">("idle");
  const [formError, setFormError] = useState<string | null>(null);

  const afterAuthPath = getRedirectDestination(
    searchParams.get("redirect_url"),
    AFTER_SIGN_UP,
  );

  const signInHref =
    searchParams.get("redirect_url") != null
      ? `/signin?redirect_url=${encodeURIComponent(searchParams.get("redirect_url")!)}`
      : "/signin";

  const ssoCallbackWithRedirect = `/sso-callback?redirect_url=${encodeURIComponent(afterAuthPath)}`;

  useEffect(() => {
    if (authLoaded && isSignedIn) {
      router.replace(afterAuthPath);
    }
  }, [authLoaded, isSignedIn, afterAuthPath, router]);

  const finalizeSignUp = async () => {
    if (!signUp || signUp.status !== "complete") return;
    const { error } = await signUp.finalize({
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
      setFormError(error.message ?? "Could not finish sign-up.");
    }
  };

  const assertNoUnsupportedMissingFields = () => {
    if (!signUp) return "Sign-up is unavailable.";
    const allowed = new Set(["email_address", "legal_accepted"]);
    const unusual = signUp.missingFields?.filter((f) => !allowed.has(f));
    if (unusual?.length) {
      return "Additional information is required for this account. Contact support or adjust Clerk sign-up settings.";
    }
    return null;
  };

  /** After create/update/verify: legal checkbox, send code, finalize, or error. */
  const continueAfterRequirements = async () => {
    if (!signUp) return;
    const unsupported = assertNoUnsupportedMissingFields();
    if (unsupported) {
      setFormError(unsupported);
      return;
    }
    if (signUp.isTransferable) {
      setFormError("An account with this email already exists. Sign in instead.");
      return;
    }
    if (signUp.status === "complete") {
      await finalizeSignUp();
      return;
    }
    if (signUp.status === "missing_requirements") {
      if (signUp.missingFields?.includes("legal_accepted")) {
        setPhase("legal");
        setFormError(null);
        return;
      }
      const needsEmail =
        signUp.unverifiedFields?.includes("email_address") ||
        signUp.verifications?.emailAddress?.status === "unverified";
      if (needsEmail) {
        const { error } = await signUp.verifications.sendEmailCode();
        if (error) {
          setFormError(error.message ?? "Could not send the verification code.");
          return;
        }
        setCodeSent(true);
        setCode("");
        return;
      }
      setFormError("Sign-up is not complete yet. Try again or use another method.");
    }
  };

  const onGoogle = async () => {
    if (!signUp) return;
    setFormError(null);
    setBusy(true);
    try {
      const { error } = await signUp.sso({
        strategy: "oauth_google",
        redirectUrl: afterAuthPath,
        redirectCallbackUrl: ssoCallbackWithRedirect,
      });
      if (error) {
        setFormError(error.message ?? "Google sign-up could not start.");
      }
    } finally {
      setBusy(false);
    }
  };

  const onSendCode = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!signUp) return;
    const trimmed = email.trim();
    if (!trimmed) return;

    setFormError(null);
    setBusy(true);
    setSendPhase("creating");
    try {
      const { error: createError } = await signUp.create({ emailAddress: trimmed });
      if (createError) {
        setFormError(createError.message ?? "Could not start sign-up.");
        return;
      }
      if (signUp.isTransferable) {
        setFormError("An account with this email already exists. Sign in instead.");
        return;
      }
      setSendPhase("continuing");
      await continueAfterRequirements();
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

  const onSubmitLegal = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!signUp) return;
    if (!legalAccepted) {
      setFormError("Please accept the terms to continue.");
      return;
    }
    setFormError(null);
    setBusy(true);
    try {
      const { error } = await signUp.update({ legalAccepted: true });
      if (error) {
        setFormError(error.message ?? "Could not save your choice.");
        return;
      }
      await continueAfterRequirements();
    } catch (err) {
      if (isClerkAPIResponseError(err)) {
        setFormError(err.errors?.[0]?.message ?? "Something went wrong.");
      } else {
        setFormError("Something went wrong. Try again.");
      }
    } finally {
      setBusy(false);
    }
  };

  const onVerifyEmailCode = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!signUp) return;
    const trimmed = code.trim();
    if (!trimmed) return;

    setFormError(null);
    setBusy(true);
    try {
      const { error } = await signUp.verifications.verifyEmailCode({
        code: trimmed,
      });
      if (error) {
        setFormError(error.message ?? "That code is not valid.");
        return;
      }

      if (signUp.status === "complete") {
        await finalizeSignUp();
        return;
      }

      await continueAfterRequirements();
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

  const onResendSignupCode = async () => {
    if (!signUp) return;
    setFormError(null);
    setBusy(true);
    try {
      const { error } = await signUp.verifications.sendEmailCode();
      if (error) {
        setFormError(error.message ?? "Could not resend the code.");
      }
    } finally {
      setBusy(false);
    }
  };

  const showSocialAndDivider = !codeSent && phase !== "legal";

  if (!authLoaded) {
    return (
      <div className="flex justify-center py-12">
        <Loader2 className="size-8 animate-spin text-primary" aria-hidden />
      </div>
    );
  }

  if (!signUp) {
    return (
      <p className="text-center text-sm text-error" role="alert">
        Sign-up is unavailable. Refresh the page or try again later.
      </p>
    );
  }

  /** Clerk may briefly refetch the SignUp object; keep UI visible instead of a full-page spinner. */
  const sessionHydrating = fetchStatus === "fetching";

  return (
    <div className="flex flex-col gap-6">
      <div id="clerk-captcha" className="empty:hidden" />

      {showSocialAndDivider ? (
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

      {phase === "legal" ? (
        <form onSubmit={onSubmitLegal} className="flex flex-col gap-4">
          <label className="flex cursor-pointer items-start gap-3 text-sm text-base-content/80">
            <input
              type="checkbox"
              className="checkbox checkbox-primary mt-0.5 shrink-0"
              checked={legalAccepted}
              onChange={(e) => setLegalAccepted(e.target.checked)}
            />
            <span>
              I agree to the terms, privacy policy, and data processing described by
              this application (as configured in Clerk).
            </span>
          </label>
          <button
            type="submit"
            disabled={busy || sessionHydrating || !legalAccepted}
            className="btn btn-primary flex w-full min-h-12 items-center justify-center gap-2 rounded-lg border-0 font-semibold shadow-sm"
          >
            {busy ? (
              <Loader2 className="size-5 animate-spin" />
            ) : (
              <>
                Continue
                <ArrowRight className="size-4 shrink-0" aria-hidden />
              </>
            )}
          </button>
        </form>
      ) : !codeSent ? (
        <form onSubmit={onSendCode} className="flex flex-col gap-4">
          <div>
            <label
              htmlFor="signup-email"
              className="mb-1 block text-sm font-medium text-base-content/80"
            >
              Email address
            </label>
            <input
              id="signup-email"
              type="email"
              autoComplete="email"
              placeholder="Enter your email address"
              className="input input-bordered w-full min-h-12 rounded-lg border-base-300 bg-base-100"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
            />
          </div>
          <p className="text-sm text-base-content/60">
            We&apos;ll email you a one-time code to confirm your address. No password needed. Messages come from Clerk’s infrastructure; some providers take a minute or filter into Promotions/spam.
          </p>
          <button
            type="submit"
            disabled={busy || sessionHydrating || !email.trim()}
            className="btn btn-primary flex w-full min-h-12 items-center justify-center gap-2 rounded-lg border-0 font-semibold shadow-sm"
          >
            {busy ? (
              <>
                <Loader2 className="size-5 animate-spin shrink-0" />
                <span>
                  {sendPhase === "creating"
                    ? "Creating sign-up…"
                    : sendPhase === "continuing"
                      ? "Sending code…"
                      : "Working…"}
                </span>
              </>
            ) : (
              <>
                Continue
                <ArrowRight className="size-4 shrink-0" aria-hidden />
              </>
            )}
          </button>
        </form>
      ) : (
        <form onSubmit={onVerifyEmailCode} className="flex flex-col gap-4">
          <p className="text-sm text-base-content/70">
            Enter the code we sent to{" "}
            <span className="font-medium text-base-content">
              {signUp.emailAddress ?? email}
            </span>
            .
          </p>
          <div>
            <label
              htmlFor="signup-email-code"
              className="mb-1 block text-sm font-medium text-base-content/80"
            >
              Verification code
            </label>
            <input
              id="signup-email-code"
              className="input input-bordered w-full min-h-12 rounded-lg border-base-300 bg-base-100 tracking-widest"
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
            className="btn btn-primary flex w-full min-h-12 items-center justify-center gap-2 rounded-lg border-0 font-semibold shadow-sm"
          >
            {busy ? (
              <Loader2 className="size-5 animate-spin" />
            ) : (
              <>
                Continue
                <ArrowRight className="size-4 shrink-0" aria-hidden />
              </>
            )}
          </button>
          <div className="flex flex-wrap items-center justify-center gap-2 text-sm">
            <button
              type="button"
              className="btn btn-ghost btn-sm"
              disabled={busy || sessionHydrating}
              onClick={onResendSignupCode}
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
                setPhase("email");
                setLegalAccepted(false);
                await signUp.reset();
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
        Already have an account?{" "}
        <Link
          href={signInHref}
          className="font-semibold text-primary underline-offset-2 hover:text-primary-focus hover:underline"
        >
          Sign in
        </Link>
      </p>
    </div>
  );
}
