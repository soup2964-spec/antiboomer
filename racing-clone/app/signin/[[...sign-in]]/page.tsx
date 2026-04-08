import type { Metadata } from "next";
import { SignIn } from "@clerk/nextjs";
import ClerkAuthShell from "@/app/components/auth/ClerkAuthShell";

export const metadata: Metadata = {
  title: "Sign in — Sponsorik",
  description: "Sign in to Sponsorik.",
};

const DASHBOARD_HOME = "/dashboard/create";

export default function SignInPage() {
  return (
    <ClerkAuthShell
      title="Sign in in seconds…"
      description="Then pick up where you left off with sponsors, lists, and campaigns."
    >
      <SignIn
        path="/signin"
        routing="path"
        signUpUrl="/create-account"
        forceRedirectUrl={DASHBOARD_HOME}
        fallbackRedirectUrl={DASHBOARD_HOME}
      />
    </ClerkAuthShell>
  );
}
