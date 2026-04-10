import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Queue | Sponsorfi",
  description: "Manage your posting queue.",
};

export default function SettingsQueuePage() {
  return (
    <div className="rounded-xl bg-base-100 p-6 shadow-sm">
      <h2 className="mb-2 text-lg font-semibold text-base-content">Queue</h2>
      <p className="text-sm text-base-content/60 max-w-xl">
        Configure how drafts and scheduled posts are queued. Connect this screen to your backend when
        queue rules are ready.
      </p>
    </div>
  );
}
