import { Suspense } from "react";
import CampaignsDashboard from "@/app/components/dashboard/CampaignsDashboard";

export default function BulkToolsPage() {
  return (
    <Suspense
      fallback={
        <div className="p-6 text-sm text-base-content/60">Loading campaign setup…</div>
      }
    >
      <CampaignsDashboard />
    </Suspense>
  );
}
