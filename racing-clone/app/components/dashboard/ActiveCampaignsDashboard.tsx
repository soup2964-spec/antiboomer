"use client";

import Link from "next/link";
import { useState } from "react";
import {
  ArrowRight,
  CheckCircle2,
  ChevronDown,
  List,
  Mail,
  Megaphone,
  PenLine,
  Send,
} from "lucide-react";
import { useCampaignOutreach } from "@/app/contexts/CampaignOutreachContext";
import { useConnectedEmails } from "@/app/contexts/ConnectedEmailsContext";
import { useSavedEmailLists } from "@/app/contexts/SavedEmailListsContext";
import { countVerifiedSafeLeads } from "@/app/lib/emailList/campaignVerifiedLeads";
import { getCampaignSendProgress } from "@/app/lib/emailList/campaignSendStats";
import {
  isOutreachCampaignDraft,
  isOutreachCampaignLive,
  isOutreachCampaignReadyNotLive,
} from "@/app/lib/campaignOutreach/campaignActivity";
import { MAX_OUTREACH_SENDS_PER_DAY } from "@/app/lib/outreach/sendQuota";

export default function ActiveCampaignsDashboard() {
  const { lists, ready: listsReady } = useSavedEmailLists();
  const { accounts } = useConnectedEmails();
  const { campaigns, ready: campaignReady, setOutreachLiveForCampaign } = useCampaignOutreach();
  const [disablingId, setDisablingId] = useState<string | null>(null);
  const [disableError, setDisableError] = useState<{ campaignId: string; message: string } | null>(
    null,
  );

  if (!listsReady || !campaignReady) {
    return (
      <div className="p-3 sm:p-4 md:p-6 w-full max-w-full min-w-0 pb-24 md:pb-6">
        <div className="max-w-3xl animate-pulse space-y-4">
          <div className="h-9 w-64 rounded-lg bg-base-300/60" />
          <div className="h-24 rounded-xl bg-base-300/40" />
        </div>
      </div>
    );
  }

  const liveCampaigns = campaigns.filter((c) =>
    isOutreachCampaignLive(c.payload, lists, accounts),
  );
  const readyNotLiveCampaigns = campaigns.filter((c) =>
    isOutreachCampaignReadyNotLive(c.payload, lists, accounts),
  );
  const draftCampaigns = campaigns.filter((c) =>
    isOutreachCampaignDraft(c.payload, lists, accounts),
  );

  return (
    <div className="p-3 sm:p-4 md:p-6 w-full max-w-full min-w-0 pb-24 md:pb-6">
      <div className="max-w-3xl flex flex-col gap-8">
        <div className="flex flex-col gap-2">
          <h1 className="text-2xl sm:text-3xl font-semibold tracking-tight text-base-content">
            Active campaigns
          </h1>
          <p className="text-sm text-base-content/60 max-w-xl">
            <strong className="font-medium text-base-content/75">Live</strong> campaigns run in
            automated sends (after you go live from step 2). You share a limit of{" "}
            {MAX_OUTREACH_SENDS_PER_DAY} emails per day across all campaigns combined.
          </p>
        </div>

        {liveCampaigns.length > 0
          ? liveCampaigns.map((c) => {
              const incLists = lists.filter((l) => c.payload.includedListIds.includes(l.id));
              const totalVerified = incLists.reduce((n, l) => n + countVerifiedSafeLeads(l.leads), 0);
              const sendProgress = getCampaignSendProgress(c.payload, incLists);
              const sender = accounts.find((a) => a.id === c.payload.senderAccountId) ?? null;
              const busy = disablingId === c.id;
              return (
                <section
                  key={c.id}
                  className="rounded-xl border border-success/30 bg-success/5 shadow-sm overflow-hidden"
                >
                  <div className="border-b border-success/20 bg-base-100/80 px-4 py-3 flex flex-wrap items-center gap-2 justify-between">
                    <div className="flex items-center gap-2 min-w-0">
                      <Megaphone className="size-5 text-success shrink-0" aria-hidden />
                      <div className="min-w-0">
                        <h2 className="font-semibold text-base text-base-content truncate">
                          {c.name}
                        </h2>
                        <p className="text-xs text-base-content/55 mt-0.5 flex items-center gap-1">
                          <CheckCircle2 className="size-3.5 text-success shrink-0" aria-hidden />
                          Live — automated sends on
                        </p>
                      </div>
                    </div>
                    <div className="flex flex-wrap items-center gap-2 shrink-0">
                      <button
                        type="button"
                        className="btn btn-sm btn-outline border-base-content/20 gap-1.5"
                        disabled={busy}
                        onClick={async () => {
                          setDisableError(null);
                          setDisablingId(c.id);
                          const r = await setOutreachLiveForCampaign(c.id, false);
                          setDisablingId(null);
                          if (!r.ok) {
                            setDisableError({
                              campaignId: c.id,
                              message: r.error ?? "Could not update campaign.",
                            });
                          }
                        }}
                      >
                        {busy ? (
                          <span className="loading loading-spinner loading-xs" aria-hidden />
                        ) : null}
                        Disable
                      </button>
                      <Link href="/dashboard/bulk-tools" className="btn btn-sm btn-primary gap-1.5">
                        Manage
                        <ArrowRight className="size-4" aria-hidden />
                      </Link>
                    </div>
                  </div>
                  {disableError?.campaignId === c.id ? (
                    <p className="px-4 pt-2 text-sm text-error" role="alert">
                      {disableError.message}
                    </p>
                  ) : null}
                  <details className="group border-t border-success/10">
                    <summary className="flex cursor-pointer list-none items-center justify-between gap-2 px-4 py-3 text-sm font-medium text-base-content/80 hover:bg-base-100/50 [&::-webkit-details-marker]:hidden">
                      <span>Campaign details</span>
                      <ChevronDown
                        className="size-4 shrink-0 text-base-content/50 transition-transform group-open:rotate-180"
                        aria-hidden
                      />
                    </summary>
                    <div className="p-4 pt-0 grid gap-4 sm:grid-cols-2 border-t border-transparent">
                      <div className="sm:col-span-2 rounded-lg border border-base-200 bg-base-100/90 p-3">
                        <div className="flex items-center gap-2 text-xs font-medium text-base-content/60 uppercase tracking-wide">
                          <Send className="size-3.5" aria-hidden />
                          Outreach progress
                        </div>
                        <p className="text-xs text-base-content/50 mt-1 mb-3">
                          Verified contacts in your lists for this campaign. Sent counts toward
                          automated outreach.
                        </p>
                        <div className="flex flex-wrap gap-4 sm:gap-8">
                          <div>
                            <p className="text-2xl font-semibold tabular-nums text-base-content">
                              {sendProgress.sent}
                            </p>
                            <p className="text-sm text-base-content/65">Sent</p>
                          </div>
                          <div>
                            <p className="text-2xl font-semibold tabular-nums text-base-content">
                              {sendProgress.pending}
                            </p>
                            <p className="text-sm text-base-content/65">Not sent yet</p>
                          </div>
                          <div className="min-w-[140px]">
                            <p className="text-sm text-base-content/55">
                              <span className="font-medium text-base-content/75">{sendProgress.audience}</span>{" "}
                              unique verified contact{sendProgress.audience === 1 ? "" : "s"} in audience
                            </p>
                          </div>
                        </div>
                      </div>
                      <div className="rounded-lg border border-base-200 bg-base-100/90 p-3">
                        <div className="flex items-center gap-2 text-xs font-medium text-base-content/60 uppercase tracking-wide">
                          <List className="size-3.5" aria-hidden />
                          Lists
                        </div>
                        <p className="mt-1 text-lg font-semibold text-base-content">
                          {incLists.length} list{incLists.length === 1 ? "" : "s"}
                        </p>
                        <p className="text-sm text-base-content/65">
                          {totalVerified} verified contact{totalVerified === 1 ? "" : "s"}
                        </p>
                      </div>
                      <div className="rounded-lg border border-base-200 bg-base-100/90 p-3">
                        <div className="flex items-center gap-2 text-xs font-medium text-base-content/60 uppercase tracking-wide">
                          <Mail className="size-3.5" aria-hidden />
                          Sending from
                        </div>
                        <p className="mt-1 text-sm font-medium text-base-content truncate" title={sender?.email}>
                          {sender?.email ?? "\u2014"}
                        </p>
                      </div>
                      <div className="sm:col-span-2 rounded-lg border border-base-200 bg-base-100/90 p-3">
                        <div className="flex items-center gap-2 text-xs font-medium text-base-content/60 uppercase tracking-wide">
                          <PenLine className="size-3.5" aria-hidden />
                          Subject line
                        </div>
                        <p className="mt-1 text-sm text-base-content line-clamp-2">
                          {c.payload.templateSubject || "\u2014"}
                        </p>
                      </div>
                    </div>
                  </details>
                </section>
              );
            })
          : null}

        {readyNotLiveCampaigns.length > 0
          ? readyNotLiveCampaigns.map((c) => (
              <section
                key={c.id}
                className="rounded-xl border border-info/35 bg-info/5 shadow-sm overflow-hidden"
              >
                <div className="border-b border-info/25 bg-base-100/80 px-4 py-3">
                  <h2 className="font-semibold text-base text-base-content truncate">{c.name}</h2>
                  <p className="text-xs text-base-content/55 mt-0.5">
                    Ready to send, but not live yet. Open setup and click <strong>Go live</strong>{" "}
                    in step 2 to enable automated sends.
                  </p>
                </div>
                <div className="px-4 py-3">
                  <Link href="/dashboard/bulk-tools?step=template" className="btn btn-sm btn-outline gap-1.5">
                    Go live now
                    <ArrowRight className="size-4" aria-hidden />
                  </Link>
                </div>
              </section>
            ))
          : null}

        {draftCampaigns.length > 0
          ? draftCampaigns.map((c) => (
              <section
                key={c.id}
                className="rounded-xl border border-warning/35 bg-warning/5 shadow-sm overflow-hidden"
              >
                <div className="border-b border-warning/25 bg-base-100/80 px-4 py-3">
                  <h2 className="font-semibold text-base text-base-content truncate">{c.name}</h2>
                  <p className="text-xs text-base-content/55 mt-0.5">
                    Setup in progress &mdash; needs a sender or lists to become active.
                  </p>
                </div>
                <div className="px-4 py-3">
                  <Link href="/dashboard/bulk-tools" className="btn btn-sm btn-outline gap-1.5">
                    Continue setup
                    <ArrowRight className="size-4" aria-hidden />
                  </Link>
                </div>
              </section>
            ))
          : null}

        {liveCampaigns.length === 0 &&
        readyNotLiveCampaigns.length === 0 &&
        draftCampaigns.length === 0 ? (
          <div className="rounded-xl border border-dashed border-base-300 bg-base-100/60 px-6 py-10 text-center" role="status">
            <Megaphone className="size-10 mx-auto text-base-content/30 mb-3" aria-hidden />
            <p className="font-medium text-base-content">No active campaigns yet</p>
            <p className="text-sm text-base-content/60 max-w-md mx-auto mt-2">
              Go to Campaigns to create one, pick saved lists and a sender inbox.
            </p>
            <Link href="/dashboard/bulk-tools" className="btn btn-primary btn-sm mt-5 gap-1.5">
              Go to Campaigns
              <ArrowRight className="size-4" aria-hidden />
            </Link>
          </div>
        ) : null}
      </div>
    </div>
  );
}
