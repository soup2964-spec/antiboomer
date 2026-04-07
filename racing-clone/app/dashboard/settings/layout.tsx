import type { ReactNode } from "react";
import SettingsTabs from "@/app/components/dashboard/SettingsTabs";

export default function SettingsLayout({ children }: { children: ReactNode }) {
  return (
    <div className="min-h-full bg-base-200/30 py-6 md:py-8">
      <div className="mx-auto w-full max-w-4xl px-4 sm:px-6">
        <div className="mb-8">
          <h1 className="mb-6 text-2xl font-bold tracking-tight text-base-content">Settings</h1>
          <SettingsTabs />
        </div>
        {children}
      </div>
    </div>
  );
}
