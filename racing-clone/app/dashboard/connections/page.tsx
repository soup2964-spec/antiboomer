import type { Metadata } from "next";
import ConnectedEmailsDashboard from "@/app/components/dashboard/ConnectedEmailsDashboard";

export const metadata: Metadata = {
  title: "Connected Emails | Sponsorik",
  description: "Connect email accounts for outreach.",
};

export default function ConnectionsPage() {
  return <ConnectedEmailsDashboard />;
}
