import type { Metadata } from "next";
import CampaignTemplateDashboard from "@/app/components/dashboard/CampaignTemplateDashboard";

export const metadata: Metadata = {
  title: "Campaign template | Sponsorik",
  description:
    "Preview your campaign email template and CAN-SPAM footer before sending.",
};

export default function CampaignTemplatePage() {
  return <CampaignTemplateDashboard />;
}
