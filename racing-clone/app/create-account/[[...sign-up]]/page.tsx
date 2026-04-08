import type { Metadata } from "next";
import { SignUp } from "@clerk/nextjs";
import ClerkAuthShell from "@/app/components/auth/ClerkAuthShell";
import { AUTH_SHELL_DESCRIPTION, AUTH_SHELL_TITLE } from "@/app/lib/auth/authShellCopy";

export const metadata: Metadata = {
  title: "Create account — Sponsorik",
  description: "Create your Sponsorik account.",
};

const AFTER_SIGN_UP = "/onboarding";

export default function CreateAccountPage() {
  return (
    <ClerkAuthShell title={AUTH_SHELL_TITLE} description={AUTH_SHELL_DESCRIPTION}>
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
