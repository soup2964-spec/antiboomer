import type { Metadata } from "next";
import Link from "next/link";
import { ArrowLeft } from "lucide-react";

export const metadata: Metadata = {
  title: "Agent setup guide | Sponsorfi",
  description: "Configure your AI receptionist agent for Sponsorfi.",
};

export default function AgentSetupGuidePage() {
  return (
    <div className="p-3 sm:p-4 md:p-6 w-full max-w-full min-w-0 pb-24 md:pb-6">
      <div className="w-full max-w-3xl flex flex-col gap-6">
        <Link
          href="/dashboard/automations/ai-receptionist"
          className="btn btn-ghost btn-sm w-fit gap-1.5 -ml-2 text-base-content/70"
        >
          <ArrowLeft className="size-4" aria-hidden />
          Back to AI receptionist
        </Link>
        <div>
          <h1 className="text-2xl sm:text-3xl font-semibold tracking-tight text-base-content">Agent setup guide</h1>
          <p className="text-sm text-base-content/60 mt-2 max-w-xl">
            Step-by-step help for configuring your AI receptionist and connecting it to your sponsorship workflow.
          </p>
        </div>
        <p className="text-sm text-base-content/70">
          Detailed steps will live here. Use the{" "}
          <Link href="/dashboard/automations/agent-onboarding-quiz" className="link link-primary">
            agent onboarding quiz
          </Link>{" "}
          to generate your full voice AI system prompt, then return here to finish agent configuration.
        </p>
      </div>
    </div>
  );
}
