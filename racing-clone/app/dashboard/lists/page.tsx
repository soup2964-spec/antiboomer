import type { Metadata } from "next";
import SavedListsDashboard from "@/app/components/dashboard/SavedListsDashboard";

export const metadata: Metadata = {
  title: "Lists | Sponsorfi",
  description: "Saved email lists from Find Sponsors.",
};

export default function DashboardListsPage() {
  return <SavedListsDashboard />;
}
