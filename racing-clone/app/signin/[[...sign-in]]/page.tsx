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
      title="Welcome back"
      description="Sign in to find sponsors, manage outreach, and track your campaigns."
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
