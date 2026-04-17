import type { Metadata } from "next";
import Link from "next/link";
import { ArrowLeft } from "lucide-react";

export const metadata: Metadata = {
  title: "AI receptionist | Sponsorfi",
  description: "Set up an AI receptionist for local businesses in exchange for sponsorship.",
};

export default function AiReceptionistPage() {
  return (
    <div className="p-3 sm:p-4 md:p-6 w-full max-w-full min-w-0 pb-24 md:pb-6">
      <div className="w-full max-w-3xl flex flex-col gap-6">
        <Link
          href="/dashboard/automations"
          className="btn btn-ghost btn-sm w-fit gap-1.5 -ml-2 text-base-content/70"
        >
          <ArrowLeft className="size-4" aria-hidden />
          Back to Automations
        </Link>
        <div>
          <h1 className="text-2xl sm:text-3xl font-semibold tracking-tight text-base-content">AI receptionist</h1>
          <p className="text-sm text-base-content/60 mt-2 max-w-xl">
            Set up an AI receptionist for local businesses in exchange for sponsorship.
          </p>
        </div>
        <p className="text-sm text-base-content/70">
          This flow is coming soon. You&apos;ll be able to configure your receptionist and sponsorship terms here.
        </p>
      </div>
    </div>
  );
}
