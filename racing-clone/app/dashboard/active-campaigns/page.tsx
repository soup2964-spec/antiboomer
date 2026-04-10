import type { Metadata } from "next";
import ActiveCampaignsDashboard from "@/app/components/dashboard/ActiveCampaignsDashboard";

export const metadata: Metadata = {
  title: "Active campaigns | Sponsorfi",
  description:
    "View outreach campaigns you have set up with lists and a sending inbox.",
};

export default function ActiveCampaignsPage() {
  return <ActiveCampaignsDashboard />;
}
