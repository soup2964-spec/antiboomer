"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

const tabs = [
  { href: "/dashboard/settings", label: "Settings", match: (p: string) => p === "/dashboard/settings" },
  {
    href: "/dashboard/settings/queue",
    label: "Queue",
    match: (p: string) => p.startsWith("/dashboard/settings/queue"),
  },
  {
    href: "/dashboard/settings/billing",
    label: "Billing",
    match: (p: string) => p.startsWith("/dashboard/settings/billing"),
  },
  {
    href: "/dashboard/settings/plans",
    label: "Plans",
    match: (p: string) => p.startsWith("/dashboard/settings/plans"),
  },
];

export default function SettingsTabs() {
  const pathname = usePathname();

  return (
    <div className="border-b border-base-300">
      <nav className="-mb-px flex flex-wrap gap-x-8 gap-y-1" aria-label="Settings sections">
        {tabs.map((t) => {
          const active = t.match(pathname);
          return (
            <Link
              key={t.href}
              href={t.href}
              className={`whitespace-nowrap border-b-2 py-2 px-1 text-sm font-medium transition-colors ${
                active
                  ? "border-primary text-primary"
                  : "border-transparent text-base-content/70 hover:border-base-300 hover:text-base-content"
              }`}
            >
              {t.label}
            </Link>
          );
        })}
      </nav>
    </div>
  );
}
