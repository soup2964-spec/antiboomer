import type { Metadata } from "next";
import { SignUp } from "@clerk/nextjs";
import ClerkAuthShell from "@/app/components/auth/ClerkAuthShell";

export const metadata: Metadata = {
  title: "Create account — Sponsorik",
  description: "Create your Sponsorik account.",
};

const AFTER_SIGN_UP = "/onboarding";

export default function CreateAccountPage() {
  return (
    <ClerkAuthShell
      title="Join in seconds…"
      description="Then start finding sponsors and running outreach in minutes."
    >
      <SignUp
        path="/create-account"
        routing="path"
        signInUrl="/signin"
        forceRedirectUrl={AFTER_SIGN_UP}
        fallbackRedirectUrl={AFTER_SIGN_UP}
      />
    </ClerkAuthShell>
  );
}
