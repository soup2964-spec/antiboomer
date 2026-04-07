import type { Metadata } from "next";
import { SignUp } from "@clerk/nextjs";

export const metadata: Metadata = {
  title: "Create account — Sponsorik",
  description: "Create your Sponsorik account.",
};

const AFTER_SIGN_UP = "/onboarding";

export default function CreateAccountPage() {
  return (
    <div className="min-h-dvh flex items-center justify-center bg-primary/5 px-4 py-10">
      <SignUp
        path="/create-account"
        routing="path"
        signInUrl="/signin"
        forceRedirectUrl={AFTER_SIGN_UP}
        fallbackRedirectUrl={AFTER_SIGN_UP}
      />
    </div>
  );
}
