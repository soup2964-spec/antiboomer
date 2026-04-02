import type { Metadata } from "next";
import OnboardingQuiz from "./OnboardingQuiz";

export const metadata: Metadata = {
  title: "Onboarding — sponsorly",
  description: "Tell us about your racing and outreach goals.",
};

export default function OnboardingPage() {
  return <OnboardingQuiz />;
}
