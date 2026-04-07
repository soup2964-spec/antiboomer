import type { Metadata } from "next";
import Link from "next/link";

export const metadata: Metadata = {
  title: "Billing | Sponsorik",
  description: "Manage billing and payment methods.",
};

export default function SettingsBillingPage() {
  return (
    <div className="space-y-6">
      <div className="rounded-xl bg-base-100 p-6 shadow-sm">
        <h2 className="mb-2 text-lg font-semibold text-base-content">Billing</h2>
        <p className="mb-4 text-sm text-base-content/60 max-w-xl">
          Update payment method, view invoices, and manage your subscription.
        </p>
        <p className="text-sm text-base-content/50 mb-4">
          Billing portal integration can open here (e.g. Stripe Customer Portal).
        </p>
        <Link href="/dashboard/settings/plans" className="btn btn-primary btn-sm">
          View plans
        </Link>
      </div>
    </div>
  );
}
