import type { Metadata } from "next";
import { Suspense } from "react";
import { Loader2 } from "lucide-react";
import ClerkAuthShell from "@/app/components/auth/ClerkAuthShell";
import CustomSignInForm from "@/app/components/auth/CustomSignInForm";
import { AUTH_SHELL_DESCRIPTION, AUTH_SHELL_TITLE } from "@/app/lib/auth/authShellCopy";

export const metadata: Metadata = {
  title: "Sign in — Sponsorik",
  description: "Sign in to Sponsorik with a one-time code sent to your email.",
};

function SignInFallback() {
  return (
    <div className="flex justify-center py-12">
      <Loader2 className="size-8 animate-spin text-primary" aria-hidden />
    </div>
  );
}

export default function SignInPage() {
  return (
    <ClerkAuthShell title={AUTH_SHELL_TITLE} description={AUTH_SHELL_DESCRIPTION}>
      <Suspense fallback={<SignInFallback />}>
        <CustomSignInForm />
      </Suspense>
    </ClerkAuthShell>
  );
}
