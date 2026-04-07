import type { Metadata } from "next";
import CreatePostDashboard from "@/app/components/dashboard/CreatePostDashboard";

export const metadata: Metadata = {
  title: "Find Sponsors | Sponsorik",
  description: "Search for contacts and view name, title, company, and email.",
};

export default function DashboardCreatePage() {
  return <CreatePostDashboard />;
}
