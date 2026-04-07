"use client";

import { useState } from "react";
import { Pencil } from "lucide-react";

export default function SettingsMainPanel() {
  const [displayName, setDisplayName] = useState("User");
  const [automationEmails, setAutomationEmails] = useState(true);
  const [postFailureAlerts, setPostFailureAlerts] = useState(false);

  return (
    <div className="space-y-6 pb-8">
      <section className="rounded-xl bg-base-100 p-6 shadow-sm">
        <h2 className="mb-4 text-lg font-semibold text-base-content">Profile</h2>
        <div className="flex flex-col gap-4 sm:flex-row sm:items-start">
          <div className="relative shrink-0">
            <div className="group relative size-14 cursor-pointer overflow-hidden rounded-full bg-primary/15 ring-1 ring-base-300">
              <div className="flex size-full items-center justify-center text-lg font-semibold text-primary">
                {displayName.slice(0, 1).toUpperCase() || "U"}
              </div>
              <div className="absolute inset-0 flex items-center justify-center rounded-full bg-black/40 opacity-0 transition-opacity group-hover:opacity-100">
                <Pencil className="size-5 text-white" aria-hidden />
              </div>
            </div>
          </div>
          <div className="min-w-0 flex-1 space-y-3">
            <div>
              <label className="text-xs text-base-content/60" htmlFor="settings-display-name">
                Display Name
              </label>
              <div className="mt-1 flex max-w-xs flex-wrap items-center gap-2">
                <input
                  id="settings-display-name"
                  type="text"
                  maxLength={50}
                  className="input input-bordered input-sm flex-1 min-w-[12rem]"
                  value={displayName}
                  onChange={(e) => setDisplayName(e.target.value)}
                  placeholder="Your name"
                />
                <button type="button" className="btn btn-sm btn-ghost" disabled>
                  Save
                </button>
              </div>
              <p className="mt-1 text-xs text-base-content/40">
                This name will be displayed across the platform
              </p>
            </div>
            <div>
              <p className="text-xs text-base-content/60">Email Address</p>
              <p className="mt-1 text-sm text-base-content">user@example.com</p>
            </div>
          </div>
        </div>
      </section>

      <section className="space-y-6 rounded-xl bg-base-100 p-6 shadow-sm">
        <div>
          <h2 className="mb-2 text-lg font-semibold text-base-content">Email Address</h2>
          <div className="mb-4">
            <span className="text-sm text-base-content/70">Current Email</span>
            <span className="ml-2 text-sm text-base-content">user@example.com</span>
          </div>
          <button type="button" className="btn btn-outline btn-sm w-full sm:w-auto">
            Change Email Address
          </button>
        </div>
        <div>
          <h2 className="mb-2 text-lg font-semibold text-base-content">Password</h2>
          <div className="space-y-2">
            <button type="button" className="btn btn-outline btn-sm w-full sm:w-auto">
              Change Password
            </button>
            <div>
              <a href="/forgot-password" className="btn btn-ghost btn-xs h-auto min-h-0 py-1 px-0 normal-case">
                Forgot Password? Send Reset Link
              </a>
            </div>
          </div>
        </div>
      </section>

      <section className="rounded-xl bg-base-100 p-6 shadow-sm">
        <h2 className="mb-2 text-lg font-semibold text-base-content">Security</h2>
        <p className="mb-4 text-sm text-base-content/60">
          Sign out of all devices and sessions. You will need to log in again everywhere.
        </p>
        <button type="button" className="btn btn-outline btn-sm w-full sm:w-auto">
          Sign Out All Devices
        </button>
      </section>

      <section className="rounded-xl bg-base-100 p-6 shadow-sm">
        <h2 className="mb-4 text-lg font-semibold text-base-content">Email Preferences</h2>
        <div className="flex flex-col gap-4 border-b border-base-300 py-3 sm:flex-row sm:items-center sm:justify-between">
          <div className="min-w-0">
            <p className="font-medium text-base-content">Automation Emails</p>
            <p className="text-sm text-base-content/60">
              Helpful reminders when you haven&apos;t posted or connected accounts
            </p>
          </div>
          <input
            type="checkbox"
            className="toggle toggle-primary shrink-0"
            checked={automationEmails}
            onChange={(e) => setAutomationEmails(e.target.checked)}
            aria-label="Automation emails"
          />
        </div>
        <div className="flex flex-col gap-4 py-3 sm:flex-row sm:items-center sm:justify-between">
          <div className="min-w-0">
            <p className="font-medium text-base-content">Post Failure Alerts</p>
            <p className="text-sm text-base-content/60">
              Get an email when a scheduled post fails to publish
            </p>
          </div>
          <input
            type="checkbox"
            className="toggle toggle-primary shrink-0"
            checked={postFailureAlerts}
            onChange={(e) => setPostFailureAlerts(e.target.checked)}
            aria-label="Post failure alerts"
          />
        </div>
      </section>
    </div>
  );
}
