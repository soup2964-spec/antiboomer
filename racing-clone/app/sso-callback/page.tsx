"use client";

import { useClerk, useSignIn, useSignUp } from "@clerk/nextjs";
import { useRouter, useSearchParams } from "next/navigation";
import { Suspense, useEffect, useRef } from "react";
import { Loader2 } from "lucide-react";
import { getRedirectDestination } from "@/app/lib/auth/redirectDestination";

const DASHBOARD_HOME = "/dashboard/create";

function SSOCallbackContent() {
  const clerk = useClerk();
  const { signIn } = useSignIn();
  const { signUp } = useSignUp();
  const router = useRouter();
  const searchParams = useSearchParams();
  const hasRun = useRef(false);

  const afterAuthPath = getRedirectDestination(
    searchParams.get("redirect_url"),
    DASHBOARD_HOME,
  );
  const redirectRaw = searchParams.get("redirect_url");
  const signInHref =
    redirectRaw != null
      ? `/signin?redirect_url=${encodeURIComponent(redirectRaw)}`
      : "/signin";
  const createAccountHref =
    redirectRaw != null
      ? `/create-account?redirect_url=${encodeURIComponent(redirectRaw)}`
      : "/create-account";

  const finalizeSignIn = async () => {
    await signIn.finalize({
      navigate: async ({ session, decorateUrl }) => {
        if (session?.currentTask) {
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
  };

  const finalizeSignUp = async () => {
    await signUp.finalize({
      navigate: async ({ session, decorateUrl }) => {
        if (session?.currentTask) {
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
  };

  useEffect(() => {
    void (async () => {
      if (!clerk.loaded || hasRun.current) {
        return;
      }
      hasRun.current = true;

      if (signIn.status === "complete") {
        await finalizeSignIn();
        return;
      }

      if (signUp.isTransferable) {
        await signIn.create({ transfer: true });
        if (signIn.createdSessionId != null) {
          await finalizeSignIn();
          return;
        }
        router.push(signInHref);
        return;
      }

      if (
        signIn.status === "needs_first_factor" &&
        !signIn.supportedFirstFactors?.every((f) => f.strategy === "enterprise_sso")
      ) {
        router.push(signInHref);
        return;
      }

      if (signIn.isTransferable) {
        await signUp.create({ transfer: true });
        if (signUp.createdSessionId != null) {
          await finalizeSignUp();
          return;
        }
        router.push(createAccountHref);
        return;
      }

      if (signUp.status === "complete") {
        await finalizeSignUp();
        return;
      }

      if (
        signIn.status === "needs_second_factor" ||
        signIn.status === "needs_new_password" ||
        signIn.status === "needs_client_trust"
      ) {
        router.push(signInHref);
        return;
      }

      if (signIn.existingSession || signUp.existingSession) {
        const sessionId =
          signIn.existingSession?.sessionId ?? signUp.existingSession?.sessionId;
        if (sessionId) {
          await clerk.setActive({
            session: sessionId,
            navigate: async ({ session, decorateUrl }) => {
              if (session?.currentTask) {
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
        }
      }
    })();
  }, [
    clerk,
    clerk.loaded,
    signIn,
    signUp,
    router,
    afterAuthPath,
    signInHref,
    createAccountHref,
  ]);

  return (
    <div className="flex min-h-[40vh] flex-col items-center justify-center gap-4 px-4">
      <Loader2 className="size-8 animate-spin text-primary" aria-hidden />
      <p className="text-center text-sm text-base-content/70">Completing sign-in…</p>
      <div id="clerk-captcha" />
    </div>
  );
}

export default function SSOCallbackPage() {
  return (
    <Suspense
      fallback={
        <div className="flex min-h-[40vh] items-center justify-center">
          <Loader2 className="size-8 animate-spin text-primary" aria-hidden />
        </div>
      }
    >
      <SSOCallbackContent />
    </Suspense>
  );
}
