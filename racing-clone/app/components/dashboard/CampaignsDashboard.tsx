"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import {
  ArrowLeft,
  ArrowRight,
  Check,
  CheckCircle2,
  Loader2,
  Mail,
  Pencil,
  Plus,
  Rocket,
  ShieldCheck,
  Trash2,
} from "lucide-react";
import { useCampaignOutreach } from "@/app/contexts/CampaignOutreachContext";
import { useConnectedEmails } from "@/app/contexts/ConnectedEmailsContext";
import { useSavedEmailLists } from "@/app/contexts/SavedEmailListsContext";
import { countVerifiedSafeLeads } from "@/app/lib/emailList/campaignVerifiedLeads";
import CampaignTemplatePanel from "@/app/components/dashboard/CampaignTemplatePanel";

function providerShort(_p: "google" | "microsoft" | "imap") {
  return "IMAP/SMTP";
}

export default function CampaignsDashboard() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const flowStep = searchParams.get("step") === "template" ? "template" : "setup";

  const { lists, ready: listsReady } = useSavedEmailLists();
  const { accounts } = useConnectedEmails();
  const {
    campaigns,
    activeCampaignId,
    activeCampaignName,
    hasActiveCampaign,
    setActiveCampaignId,
    createCampaign,
    removeCampaign,
    renameCampaign,
    includedListIds,
    toggleListIncluded,
    setIncludedListIds,
    senderAccountId,
    setSenderAccountId,
    outreachLive,
    setActiveCampaignOutreachLive,
    ready: campaignReady,
  } = useCampaignOutreach();

  const [editingName, setEditingName] = useState(false);
  const [draftName, setDraftName] = useState("");
  const [launching, setLaunching] = useState(false);
  const [launchError, setLaunchError] = useState<string | null>(null);
  const [launchResult, setLaunchResult] = useState<{
    sent: number;
    failed: number;
    skippedSuppressed: number;
    attemptedCap: number;
  } | null>(null);

  const startRename = () => {
    setDraftName(activeCampaignName);
    setEditingName(true);
  };
  const confirmRename = () => {
    const trimmed = draftName.trim();
    if (trimmed && activeCampaignId) {
      renameCampaign(activeCampaignId, trimmed);
    }
    setEditingName(false);
  };

  useEffect(() => {
    if (!listsReady || !campaignReady) return;
    const valid = new Set(lists.map((l) => l.id));
    const next = includedListIds.filter((id) => valid.has(id));
    if (next.length !== includedListIds.length) {
      setIncludedListIds(next);
    }
  }, [lists, listsReady, campaignReady, includedListIds, setIncludedListIds]);

  useEffect(() => {
    if (!senderAccountId) return;
    if (!accounts.some((a) => a.id === senderAccountId)) {
      setSenderAccountId(null);
    }
  }, [accounts, senderAccountId, setSenderAccountId]);

  const includedLists = lists.filter((l) => includedListIds.includes(l.id));
  const sender = accounts.find((a) => a.id === senderAccountId) ?? null;
  const totalVerifiedInCampaign = includedLists.reduce(
    (n, l) => n + countVerifiedSafeLeads(l.leads),
    0,
  );

  const goToEmailTemplate = () => {
    router.replace("/dashboard/bulk-tools?step=template", { scroll: false });
  };

  const goBackToSetup = () => {
    router.replace("/dashboard/bulk-tools", { scroll: false });
  };

  const canGoLive = Boolean(activeCampaignId) && Boolean(senderAccountId) && includedListIds.length > 0;

  const goLiveAndSendNow = async () => {
    if (!activeCampaignId || launching) return;
    setLaunchError(null);
    setLaunchResult(null);
    setLaunching(true);

    const live = await setActiveCampaignOutreachLive(true);
    if (!live.ok) {
      setLaunchError(live.error || "Could not mark campaign as live.");
      setLaunching(false);
      return;
    }

    try {
      const r = await fetch(`/api/me/campaigns/${activeCampaignId}/send`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ limit: 1 }),
      });
      const data: unknown = await r.json().catch(() => ({}));
      if (!r.ok) {
        const errorMsg =
          typeof (data as { error?: unknown }).error === "string"
            ? (data as { error: string }).error
            : "Campaign is live, but first send could not start.";
        setLaunchError(errorMsg);
      } else {
        const payload = data as {
          sent?: unknown;
          failed?: unknown;
          skippedSuppressed?: unknown;
          attemptedCap?: unknown;
        };
        setLaunchResult({
          sent: typeof payload.sent === "number" ? payload.sent : 0,
          failed: typeof payload.failed === "number" ? payload.failed : 0,
          skippedSuppressed:
            typeof payload.skippedSuppressed === "number" ? payload.skippedSuppressed : 0,
          attemptedCap: typeof payload.attemptedCap === "number" ? payload.attemptedCap : 0,
        });
      }
    } catch {
      setLaunchError("Campaign is live, but first send could not start due to a network error.");
    } finally {
      setLaunching(false);
    }
  };

  if (flowStep === "template") {
    return (
      <div className="p-3 sm:p-4 md:p-6 w-full max-w-full min-w-0 pb-24 md:pb-6">
        <div className="max-w-3xl flex flex-col gap-8">
          <div className="flex flex-col sm:flex-row sm:items-start sm:justify-between gap-4">
            <div className="flex flex-col gap-2 min-w-0">
              <p className="text-xs font-medium text-base-content/50 uppercase tracking-wide">
                Campaign setup
                <span aria-hidden className="mx-1.5 text-base-content/35">
                  ·
                </span>
                Step 2 of 2
              </p>
              <h1 className="text-2xl sm:text-3xl font-semibold tracking-tight text-base-content">
                Email template
              </h1>
              <p className="text-sm text-base-content/60 max-w-xl">
                Review the template and compliance footer for{" "}
                <span className="font-medium text-base-content/80">{activeCampaignName}</span>.
              </p>
            </div>
            <button
              type="button"
              className="btn btn-outline btn-sm gap-2 shrink-0 self-start"
              onClick={goBackToSetup}
            >
              <ArrowLeft className="size-4" aria-hidden />
              Back to setup
            </button>
          </div>

          <CampaignTemplatePanel />

          <section className="rounded-xl border border-base-300 bg-base-100 shadow-sm p-4">
            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
              <div className="min-w-0">
                <p className="text-sm font-medium text-base-content flex items-center gap-2">
                  {outreachLive ? (
                    <>
                      <CheckCircle2 className="size-4 text-success" aria-hidden />
                      Campaign is live
                    </>
                  ) : (
                    "Final step: make this campaign live"
                  )}
                </p>
                <p className="text-xs text-base-content/60 mt-1">
                  {outreachLive
                    ? "Automated dispatch is active every 30 minutes. You can also trigger the next send now."
                    : "This marks the campaign as live, sends the first email immediately, then automated dispatch continues every 30 minutes."}
                </p>
              </div>
              <button
                type="button"
                className={`btn gap-2 shrink-0 ${outreachLive ? "btn-success" : "btn-primary"}`}
                onClick={goLiveAndSendNow}
                disabled={!canGoLive || launching}
              >
                {launching ? <Loader2 className="size-4 animate-spin" aria-hidden /> : <Rocket className="size-4" aria-hidden />}
                {outreachLive ? "Send next email now" : "Go live & send first email"}
              </button>
            </div>
            {!canGoLive ? (
              <p className="mt-3 text-xs text-base-content/65">
                To go live, select at least one list and a connected sender in step 1.
              </p>
            ) : null}
            {launchError ? (
              <p className="mt-3 text-sm text-error">{launchError}</p>
            ) : null}
            {launchResult ? (
              <p className="mt-3 text-sm text-success flex items-center gap-2">
                <CheckCircle2 className="size-4 shrink-0" aria-hidden />
                Live. Sent {launchResult.sent}, failed {launchResult.failed}, suppressed{" "}
                {launchResult.skippedSuppressed} (attempted cap {launchResult.attemptedCap}).
              </p>
            ) : null}
          </section>
        </div>
      </div>
    );
  }

  return (
    <div className="p-3 sm:p-4 md:p-6 w-full max-w-full min-w-0 pb-24 md:pb-6">
      <div className="max-w-3xl flex flex-col gap-8">
        <div className="flex flex-col gap-2">
          <p className="text-xs font-medium text-base-content/50 uppercase tracking-wide">
            Campaign setup
            <span aria-hidden className="mx-1.5 text-base-content/35">
              ·
            </span>
            Step 1 of 2
          </p>
          <h1 className="text-2xl sm:text-3xl font-semibold tracking-tight text-base-content">
            Campaign setup
          </h1>
          <p className="text-sm text-base-content/60 max-w-xl">
            Choose which saved lists feed this campaign and the connected inbox that sends mail.
          </p>
        </div>

        {/* ── Campaign selection + inline rename ── */}
        <section className="rounded-xl border border-base-300 bg-base-100 shadow-sm overflow-hidden">
          <div className="border-b border-base-300 bg-base-200/40 px-4 py-3">
            <h2 className="font-semibold text-base text-base-content">Campaign selection</h2>
          </div>
          <div className="p-4 flex flex-col gap-3">
            <div className="flex flex-wrap items-end gap-3">
              <label className="form-control w-full sm:max-w-sm">
                <span className="label-text text-sm font-medium pb-1">Active campaign</span>
                <select
                  className="select select-bordered w-full"
                  value={activeCampaignId ?? ""}
                  onChange={(e) => setActiveCampaignId(e.target.value)}
                  disabled={!hasActiveCampaign}
                >
                  {campaigns.map((c) => (
                    <option key={c.id} value={c.id}>
                      {c.name}
                    </option>
                  ))}
                </select>
              </label>
              <button
                type="button"
                className="btn btn-outline btn-sm gap-1.5"
                onClick={() => createCampaign(`Campaign ${campaigns.length + 1}`)}
              >
                <Plus className="size-4" aria-hidden />
                New
              </button>
              <button
                type="button"
                className="btn btn-outline btn-sm gap-1.5 text-error border-error/40 hover:bg-error/10"
                onClick={() => {
                  if (activeCampaignId) removeCampaign(activeCampaignId);
                }}
                disabled={campaigns.length <= 1 || !activeCampaignId}
              >
                <Trash2 className="size-4" aria-hidden />
                Delete
              </button>
            </div>

            {/* Inline rename */}
            <div className="flex items-center gap-2">
              {editingName ? (
                <>
                  <input
                    type="text"
                    className="input input-bordered input-sm w-full max-w-xs"
                    value={draftName}
                    onChange={(e) => setDraftName(e.target.value)}
                    onKeyDown={(e) => {
                      if (e.key === "Enter") confirmRename();
                      if (e.key === "Escape") setEditingName(false);
                    }}
                    autoFocus
                  />
                  <button
                    type="button"
                    className="btn btn-sm btn-primary gap-1"
                    onClick={confirmRename}
                  >
                    <Check className="size-4" aria-hidden />
                    Save
                  </button>
                  <button
                    type="button"
                    className="btn btn-sm btn-ghost"
                    onClick={() => setEditingName(false)}
                  >
                    Cancel
                  </button>
                </>
              ) : (
                <>
                  <p className="text-sm text-base-content/70">
                    <span className="font-medium text-base-content/85">{activeCampaignName}</span>
                  </p>
                  <button
                    type="button"
                    className="btn btn-xs btn-ghost gap-1 text-base-content/50 hover:text-base-content"
                    onClick={startRename}
                    disabled={!hasActiveCampaign}
                  >
                    <Pencil className="size-3" aria-hidden />
                    Rename
                  </button>
                </>
              )}
            </div>
          </div>
        </section>

        {/* ── Lists ── */}
        <section
          className="rounded-xl border border-base-300 bg-base-100 shadow-sm overflow-hidden"
          aria-labelledby="campaign-lists-heading"
        >
          <div className="border-b border-base-300 bg-base-200/40 px-4 py-3">
            <h2 id="campaign-lists-heading" className="font-semibold text-base text-base-content">
              Lists in this campaign
            </h2>
            <p className="text-xs text-base-content/55 mt-0.5">
              Toggle saved lists here. Totals count only DeBounce-verified contacts (Safe to send).
              {includedListIds.length > 0 ? (
                <>
                  {" "}
                  <span className="font-medium text-base-content/70">
                    {includedListIds.length} list
                    {includedListIds.length === 1 ? "" : "s"}, {totalVerifiedInCampaign} verified
                    contact{totalVerifiedInCampaign === 1 ? "" : "s"}.
                  </span>
                </>
              ) : null}
            </p>
          </div>
          <div className="p-4 flex flex-col gap-3">
            <div
              className="flex gap-3 rounded-lg border border-primary/25 bg-primary/5 px-3 py-2.5 text-sm text-base-content/85"
              role="note"
              aria-label="Verified contacts only"
            >
              <ShieldCheck className="size-5 shrink-0 text-primary mt-0.5" aria-hidden />
              <div className="min-w-0 space-y-1">
                <p className="font-medium text-base-content">Verified contacts only</p>
                <p className="text-xs text-base-content/70 leading-relaxed">
                  Numbers below and in your campaign total include only emails marked{" "}
                  <strong className="font-medium text-base-content/80">Safe to send</strong> after
                  verification on{" "}
                  <Link href="/dashboard/lists" className="link link-primary font-medium">
                    Lists
                  </Link>
                  . Other saved contacts stay on the list but are not counted for outreach here.
                </p>
              </div>
            </div>
            {!listsReady ? (
              <p className="text-sm text-base-content/50">Loading lists…</p>
            ) : lists.length === 0 ? (
              <div className="rounded-lg border border-dashed border-base-300 bg-base-200/20 px-4 py-8 text-center">
                <p className="text-sm text-base-content/65">
                  No saved lists yet.{" "}
                  <Link href="/dashboard/create" className="link link-primary font-medium">
                    Find sponsors
                  </Link>{" "}
                  or{" "}
                  <Link href="/dashboard/lists" className="link link-primary font-medium">
                    open Email list
                  </Link>{" "}
                  to create one.
                </p>
              </div>
            ) : (
              <ul className="flex flex-col gap-2">
                {lists.map((list) => {
                  const checked = includedListIds.includes(list.id);
                  const verifiedCount = countVerifiedSafeLeads(list.leads);
                  const totalCount = list.leads.length;
                  return (
                    <li
                      key={list.id}
                      className={`flex items-start gap-3 rounded-lg border px-3 py-2.5 transition-colors ${
                        checked
                          ? "border-primary/40 bg-primary/5"
                          : "border-base-200 bg-base-100"
                      }`}
                    >
                      <label className="flex cursor-pointer items-start gap-3 flex-1 min-w-0">
                        <input
                          type="checkbox"
                          className="checkbox checkbox-primary checkbox-sm mt-0.5 shrink-0 rounded"
                          checked={checked}
                          onChange={() => toggleListIncluded(list.id)}
                          aria-describedby={`list-meta-${list.id}`}
                        />
                        <span className="min-w-0 flex-1">
                          <span className="font-medium text-sm text-base-content block truncate">
                            {list.name}
                          </span>
                          <span
                            id={`list-meta-${list.id}`}
                            className="text-xs text-base-content/50"
                          >
                            <span className="font-medium text-base-content/65">
                              {verifiedCount} verified
                            </span>
                            {totalCount !== verifiedCount ? (
                              <span className="text-base-content/45">
                                {" "}
                                · {totalCount} total in list
                              </span>
                            ) : null}
                            {" · "}
                            saved {new Date(list.createdAt).toLocaleDateString()}
                          </span>
                        </span>
                      </label>
                    </li>
                  );
                })}
              </ul>
            )}
          </div>
        </section>

        {/* ── Sending from ── */}
        <section
          className="rounded-xl border border-base-300 bg-base-100 shadow-sm overflow-hidden"
          aria-labelledby="campaign-sender-heading"
        >
          <div className="border-b border-base-300 bg-base-200/40 px-4 py-3">
            <h2 id="campaign-sender-heading" className="font-semibold text-base text-base-content">
              Sending from
            </h2>
            <p className="text-xs text-base-content/55 mt-0.5">
              Connected inbox used as the from-address for this campaign.
            </p>
          </div>
          <div className="p-4 space-y-3">
            {accounts.length === 0 ? (
              <div className="rounded-lg border border-dashed border-base-300 bg-base-200/20 px-4 py-8 text-center">
                <Mail className="size-8 mx-auto text-base-content/35 mb-2" aria-hidden />
                <p className="text-sm text-base-content/65">
                  Connect an email account first in{" "}
                  <Link href="/dashboard/connections" className="link link-primary font-medium">
                    Connected Emails
                  </Link>
                  .
                </p>
              </div>
            ) : (
              <>
                <label className="form-control w-full max-w-md">
                  <span className="label-text text-sm font-medium pb-1">Account</span>
                  <select
                    className="select select-bordered w-full"
                    value={senderAccountId ?? ""}
                    onChange={(e) =>
                      setSenderAccountId(e.target.value === "" ? null : e.target.value)
                    }
                  >
                    <option value="">Choose connected email…</option>
                    {accounts.map((a) => (
                      <option key={a.id} value={a.id}>
                        {a.email} ({providerShort(a.provider)})
                      </option>
                    ))}
                  </select>
                </label>
                {sender ? (
                  <div className="flex items-center gap-3 rounded-lg border border-base-200 bg-base-200/30 px-3 py-2 text-sm">
                    <Mail className="size-4 text-primary shrink-0" aria-hidden />
                    <div className="min-w-0">
                      <p className="font-medium text-base-content truncate">{sender.email}</p>
                      <p className="text-xs text-base-content/50">
                        {providerShort(sender.provider)}
                      </p>
                    </div>
                  </div>
                ) : null}
              </>
            )}
          </div>
        </section>

        {/* ── Next button ── */}
        <div className="flex justify-end">
          <button type="button" className="btn btn-primary gap-2" onClick={goToEmailTemplate}>
            Next: Email template
            <ArrowRight className="size-4" aria-hidden />
          </button>
        </div>
      </div>
    </div>
  );
}
