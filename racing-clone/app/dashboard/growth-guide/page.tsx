import type { Metadata } from "next";
import Link from "next/link";

export const metadata: Metadata = {
  title: "Growth guide | Sponsorfi",
  description: "Growth and sponsorship guidance for Sponsorfi.",
};

export default function GrowthGuideDashboardPage() {
  return (
    <div className="p-3 sm:p-4 md:p-6 w-full max-w-full min-w-0 pb-24 md:pb-6">
      <div className="card bg-base-100 border border-base-300 shadow-sm max-w-lg">
        <div className="card-body items-center text-center py-12 sm:py-16">
          <h1 className="text-2xl font-semibold tracking-tight">Growth guide</h1>
          <p className="text-lg text-base-content/70 mt-2">Coming soon!</p>
          <Link href="/dashboard/automations" className="btn btn-ghost btn-sm mt-4">
            Back to Automations
          </Link>
        </div>
      </div>
    </div>
  );
}
