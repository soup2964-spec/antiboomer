import type { Metadata } from "next";
import Link from "next/link";

export const metadata: Metadata = {
  title: "Workspaces | Sponsorfi",
  description: "Manage your workspaces.",
};

export default function WorkspacesPage() {
  return (
    <div className="w-full max-w-2xl space-y-4">
      <h1 className="text-3xl font-semibold">Workspaces</h1>
      <p className="text-base-content/70">
        Create and switch workspaces here. This page is a placeholder until workspace management is
        wired up.
      </p>
      <Link href="/dashboard/create" className="btn btn-primary btn-sm">
        Back to Find Sponsors
      </Link>
    </div>
  );
}
