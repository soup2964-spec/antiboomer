import type { Metadata } from "next";
import { Suspense } from "react";
import { Loader2 } from "lucide-react";
import ClerkAuthShell from "@/app/components/auth/ClerkAuthShell";
import CustomSignInForm from "@/app/components/auth/CustomSignInForm";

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
    <ClerkAuthShell
      title="Sign in with email"
      description="We’ll send a one-time code to your inbox—quick and password-free."
    >
      <Suspense fallback={<SignInFallback />}>
        <CustomSignInForm />
      </Suspense>
    </ClerkAuthShell>
  );
}
