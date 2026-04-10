import type { Metadata } from "next";
import SettingsMainPanel from "@/app/components/dashboard/SettingsMainPanel";

export const metadata: Metadata = {
  title: "Settings | Sponsorfi",
  description: "Manage your account settings, email preferences, and posting goals.",
};

export default function SettingsPage() {
  return <SettingsMainPanel />;
}
