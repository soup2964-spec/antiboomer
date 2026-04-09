import type { Metadata } from "next";
import { BillingSectionClient } from "@/app/dashboard/settings/billing/BillingSectionClient";

export const metadata: Metadata = {
  title: "Billing | Sponsorik",
  description: "Manage billing and payment methods.",
};

export default function SettingsBillingPage() {
  return (
    <div className="space-y-6">
      <BillingSectionClient />
    </div>
  );
}
