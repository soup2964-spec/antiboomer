import type { Metadata } from "next";
import { SignIn } from "@clerk/nextjs";

export const metadata: Metadata = {
  title: "Sign in — Sponsorik",
  description: "Sign in to Sponsorik.",
};

const DASHBOARD_HOME = "/dashboard/create";

export default function SignInPage() {
  return (
    <div className="min-h-dvh flex items-center justify-center bg-primary/5 px-4 py-10">
      <SignIn
        path="/signin"
        routing="path"
        signUpUrl="/create-account"
        forceRedirectUrl={DASHBOARD_HOME}
        fallbackRedirectUrl={DASHBOARD_HOME}
      />
    </div>
  );
}
