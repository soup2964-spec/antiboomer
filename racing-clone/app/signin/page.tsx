import type { Metadata } from "next";
import AuthCard from "../components/auth/AuthCard";

export const metadata: Metadata = {
  title: "Sign in — sponsorly",
  description: "Sign in to sponsorly with email or Google.",
};

export default function SignInPage() {
  return <AuthCard variant="signin" />;
}
