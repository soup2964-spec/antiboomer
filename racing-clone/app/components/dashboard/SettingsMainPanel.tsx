"use client";

import { useClerk, useUser } from "@clerk/nextjs";
import Image from "next/image";
import { useEffect, useState } from "react";
import { Pencil } from "lucide-react";
import {
  clerkAvatarInitial,
  clerkDisplayName,
  clerkPrimaryEmail,
} from "@/app/lib/clerkUserDisplay";

export default function SettingsMainPanel() {
  const { user, isLoaded } = useUser();
  const { openUserProfile } = useClerk();
  const [displayName, setDisplayName] = useState("");
  const [automationEmails, setAutomationEmails] = useState(true);
  const [postFailureAlerts, setPostFailureAlerts] = useState(false);

  const primaryEmail = clerkPrimaryEmail(user);

  useEffect(() => {
    if (!isLoaded || !user) return;
    const email = clerkPrimaryEmail(user);
    const fromClerk = clerkDisplayName(user);
    setDisplayName(fromClerk || email.split("@")[0] || "");
  }, [isLoaded, user]);

  const avatarLetter = clerkAvatarInitial(user);
  const profileImageUrl = user?.imageUrl?.trim() || null;

  return (
    <div className="space-y-6 pb-8">
      <section className="rounded-xl bg-base-100 p-6 shadow-sm">
        <h2 className="mb-4 text-lg font-semibold text-base-content">Profile</h2>
        <div className="flex flex-col gap-4 sm:flex-row sm:items-start">
          <div className="relative shrink-0">
            <div className="group relative size-14 cursor-pointer overflow-hidden rounded-full bg-primary/15 ring-1 ring-base-300">
              {profileImageUrl ? (
                <Image
                  src={profileImageUrl}
                  alt=""
                  width={56}
                  height={56}
                  className="size-full object-cover"
                  unoptimized
                />
              ) : (
                <div className="flex size-full items-center justify-center text-lg font-semibold text-primary">
                  {!isLoaded ? "…" : avatarLetter}
                </div>
              )}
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
                  placeholder={isLoaded ? "Your name" : "Loading…"}
                  disabled={!isLoaded}
                />
                <button type="button" className="btn btn-sm btn-ghost" disabled>
                  Save
                </button>
              </div>
              <p className="mt-1 text-xs text-base-content/40">
                Name and photo come from your Clerk account. Use{" "}
                <button
                  type="button"
                  className="link link-primary align-baseline"
                  onClick={() => openUserProfile()}
                >
                  Manage account
                </button>{" "}
                to update them.
              </p>
            </div>
            <div>
              <p className="text-xs text-base-content/60">Email Address</p>
              <p className="mt-1 text-sm text-base-content break-all">
                {!isLoaded ? "Loading…" : primaryEmail || "—"}
              </p>
            </div>
          </div>
        </div>
      </section>

      <section className="space-y-6 rounded-xl bg-base-100 p-6 shadow-sm">
        <div>
          <h2 className="mb-2 text-lg font-semibold text-base-content">Email Address</h2>
          <div className="mb-4">
            <span className="text-sm text-base-content/70">Current Email</span>
            <span className="ml-2 text-sm text-base-content break-all">
              {!isLoaded ? "Loading…" : primaryEmail || "—"}
            </span>
          </div>
          <button
            type="button"
            className="btn btn-outline btn-sm w-full sm:w-auto"
            onClick={() => openUserProfile()}
          >
            Change Email Address
          </button>
        </div>
        <div>
          <h2 className="mb-2 text-lg font-semibold text-base-content">Password</h2>
          <div className="space-y-2">
            <button
              type="button"
              className="btn btn-outline btn-sm w-full sm:w-auto"
              onClick={() => openUserProfile()}
            >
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
