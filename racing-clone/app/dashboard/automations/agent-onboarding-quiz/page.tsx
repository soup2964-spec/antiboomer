import type { Metadata } from "next";
import AgentOnboardingQuiz from "./AgentOnboardingQuiz";

export const metadata: Metadata = {
  title: "Agent onboarding quiz | Sponsorfi",
  description:
    "Answer questions to generate the Message & Request voice AI prompt and email strategy block for your business.",
};

export default function AgentOnboardingQuizPage() {
  return (
    <div className="p-3 sm:p-4 md:p-6 w-full max-w-full min-w-0 pb-24 md:pb-6">
      <AgentOnboardingQuiz />
    </div>
  );
}
