import type { Metadata } from "next";
import { SettingsPlansContent } from "./SettingsPlansContent";

export const metadata: Metadata = {
  title: "Plans | Sponsorfi",
  description: "Choose or change your plan.",
};

export default function SettingsPlansPage() {
  return <SettingsPlansContent />;
}
