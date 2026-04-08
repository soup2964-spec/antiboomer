import type { Metadata } from "next";
import { Suspense } from "react";
import { Loader2 } from "lucide-react";
import ClerkAuthShell from "@/app/components/auth/ClerkAuthShell";
import CustomSignUpForm from "@/app/components/auth/CustomSignUpForm";
import { AUTH_SHELL_DESCRIPTION, AUTH_SHELL_TITLE } from "@/app/lib/auth/authShellCopy";

export const metadata: Metadata = {
  title: "Create account — Sponsorik",
  description: "Create your Sponsorik account with email and a one-time code.",
};

function SignUpFallback() {
  return (
    <div className="flex justify-center py-12">
      <Loader2 className="size-8 animate-spin text-primary" aria-hidden />
    </div>
  );
}

export default function CreateAccountPage() {
  return (
    <ClerkAuthShell title={AUTH_SHELL_TITLE} description={AUTH_SHELL_DESCRIPTION}>
      <Suspense fallback={<SignUpFallback />}>
        <CustomSignUpForm />
      </Suspense>
    </ClerkAuthShell>
  );
}
