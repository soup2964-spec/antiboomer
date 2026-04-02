import type { Metadata } from "next";
import AuthCard from "../components/auth/AuthCard";

export const metadata: Metadata = {
  title: "Create account — sponsorly",
  description: "Create your sponsorly account.",
};

export default function CreateAccountPage() {
  return <AuthCard variant="signup" />;
}
